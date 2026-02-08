"use client";

import {
  AlertCircleIcon,
  CheckCircle2Icon,
  FileArchiveIcon,
  FileIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  HeadphonesIcon,
  ImageIcon,
  Loader2Icon,
  Trash2Icon,
  UploadIcon,
  VideoIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient, useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  formatBytes,
  useFileUpload,
} from "@/hooks/use-file-upload";
import { useJobProgress } from "@/hooks/use-job-progress";
import { QUERY_KEYS } from "@/constants/core";

const getFileIcon = (file: { file: File | { type: string; name: string } }) => {
  const fileType = file.file instanceof File ? file.file.type : file.file.type;
  const fileName = file.file instanceof File ? file.file.name : file.file.name;

  const iconMap = {
    archive: {
      conditions: (type: string, name: string) =>
        type.includes("zip") ||
        type.includes("archive") ||
        name.endsWith(".zip") ||
        name.endsWith(".rar"),
      icon: FileArchiveIcon,
    },
    audio: {
      conditions: (type: string) => type.includes("audio/"),
      icon: HeadphonesIcon,
    },
    excel: {
      conditions: (type: string, name: string) =>
        type.includes("excel") ||
        name.endsWith(".xls") ||
        name.endsWith(".xlsx"),
      icon: FileSpreadsheetIcon,
    },
    image: {
      conditions: (type: string) => type.startsWith("image/"),
      icon: ImageIcon,
    },
    pdf: {
      conditions: (type: string, name: string) =>
        type.includes("pdf") ||
        name.endsWith(".pdf") ||
        type.includes("word") ||
        name.endsWith(".doc") ||
        name.endsWith(".docx"),
      icon: FileTextIcon,
    },
    video: {
      conditions: (type: string) => type.includes("video/"),
      icon: VideoIcon,
    },
  };

  for (const { icon: Icon, conditions } of Object.values(iconMap)) {
    if (conditions(fileType, fileName)) {
      return <Icon className="size-5 opacity-60" />;
    }
  }

  return <FileIcon className="size-5 opacity-60" />;
};

const getFilePreview = (file: {
  file: File | { type: string; name: string; url?: string };
}) => {
  const fileType = file.file instanceof File ? file.file.type : file.file.type;
  const fileName = file.file instanceof File ? file.file.name : file.file.name;

  const renderImage = (src: string) => (
    <img
      alt={fileName}
      className="size-full rounded-t-[inherit] object-cover"
      src={src}
    />
  );

  return (
    <div className="flex aspect-square items-center justify-center overflow-hidden rounded-t-[inherit] bg-accent">
      {fileType.startsWith("image/") ? (
        file.file instanceof File ? (
          (() => {
            const previewUrl = URL.createObjectURL(file.file);
            return renderImage(previewUrl);
          })()
        ) : file.file.url ? (
          renderImage(file.file.url)
        ) : (
          <ImageIcon className="size-5 opacity-60" />
        )
      ) : (
        getFileIcon(file)
      )}
    </div>
  );
};

export default function Upload() {
  const maxSizeMB = 20;
  const maxSize = maxSizeMB * 1024 * 1024;
  const maxFiles = 3;
  const queryClient = useQueryClient();

  // Persist batchId in TanStack Query cache so it survives tab switches
  const { data: batchId } = useQuery<string | null>({
    queryKey: [QUERY_KEYS.ACTIVE_BATCH],
    queryFn: () => null,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
  });

  const setBatchId = (id: string | null) => {
    queryClient.setQueryData([QUERY_KEYS.ACTIVE_BATCH], id);
  };

  const [
    { files, isDragging, errors, uploadStatus },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      clearFiles,
      getInputProps,
      uploadFiles,
      cancelUpload,
      setUploadStatus,
    },
  ] = useFileUpload({
    maxFiles,
    maxSize,
    multiple: true,
    accept: ".pdf,image/*",
    onUploadComplete: (status) => {
      console.log("Upload complete:", status);
    },
    onUploadError: (error: string) => {
      console.error("Upload error:", error);
      toast.error("Upload failed", {
        description: error,
      });
    },
  });

  // Track job progress with SSE — state is cached in TanStack Query
  const { jobs } = useJobProgress({
    batchId: batchId ?? null,
    onJobProgress: (job) => {
      console.log("Job progress:", job);
    },
    onJobCompleted: (job) => {
      toast.success(`${job.filename} processed!`, {
        description: `${job.metadata?.chunksCreated || 0} chunks created`,
        duration: 3000,
      });
    },
    onJobFailed: (job) => {
      toast.error(`Failed to process ${job.filename}`, {
        description: job.error || "Unknown error",
        duration: 5000,
      });
    },
    onBatchCompleted: (_batch, completedJobs) => {
      console.log("[Upload] Batch completed, all jobs done");
      const successful = completedJobs.filter((j) => j.status === "completed").length;
      const failed = completedJobs.filter((j) => j.status === "failed").length;

      if (failed === 0) {
        toast.success("All files processed!", {
          description: `${successful} file${successful > 1 ? "s" : ""} processed successfully`,
          duration: 4000,
        });

        // Clear files 3 seconds after successful batch completion
        setTimeout(() => {
          console.log("[Upload] Auto-clearing files after successful batch");
          clearFiles();
        }, 3000);
      } else {
        toast.warning("Batch processing completed", {
          description: `${successful} succeeded, ${failed} failed`,
          duration: 5000,
        });
      }

      // Set final status and clear batch
      const finalStatus = failed === 0 ? "completed" : "failed";
      console.log("[Upload] Setting final status:", finalStatus);
      setUploadStatus(finalStatus);

      console.log("[Upload] Clearing batchId to terminate SSE");
      setBatchId(null);
    },
    onError: (error) => {
      toast.error("Connection error", {
        description: error,
      });
    },
  });

  // Derive per-file status from SSE job data
  const getFileStatus = (file: { file: File | { type: string; name: string } }) => {
    const fileName = file.file instanceof File ? file.file.name : file.file.name;
    const job = jobs.find((j) => j.filename === fileName);
    if (!job) return uploadStatus;
    return job.status;
  };

  const handleUploadClick = async () => {
    try {
      const response = await uploadFiles();
      console.log("[Upload] Response:", response);

      if (response?.data?.batchId) {
        console.log("[Upload] Setting batchId:", response.data.batchId);
        setBatchId(response.data.batchId);
        toast.info("Upload started", {
          description: `Processing ${response.data.total} file${response.data.total > 1 ? "s" : ""}...`,
          duration: 2000,
        });
      } else {
        console.error("[Upload] No batchId in response:", response);
        toast.error("Upload failed", {
          description: "No batch ID received from server",
        });
      }
    } catch (error) {
      console.error("[Upload] Error:", error);
      toast.error("Upload failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const renderStatusBadge = (fileStatus: string) => {
    switch (fileStatus) {
      case "uploading":
        return (
          <div className="top-2 left-2 absolute">
            <div className="flex items-center gap-1 rounded-full bg-blue-500 px-2 py-1 text-white text-xs">
              <Loader2Icon className="size-3 animate-spin" />
              Uploading
            </div>
          </div>
        );
      case "queued":
        return (
          <div className="top-2 left-2 absolute">
            <div className="flex items-center gap-1 rounded-full bg-yellow-500 px-2 py-1 text-white text-xs">
              <Loader2Icon className="size-3" />
              Queued
            </div>
          </div>
        );
      case "processing":
        return (
          <div className="top-2 left-2 absolute">
            <div className="flex items-center gap-1 rounded-full bg-orange-500 px-2 py-1 text-white text-xs">
              <Loader2Icon className="size-3 animate-spin" />
              Processing
            </div>
          </div>
        );
      case "completed":
        return (
          <div className="top-2 left-2 absolute">
            <div className="flex items-center gap-1 rounded-full bg-green-500 px-2 py-1 text-white text-xs">
              <CheckCircle2Icon className="size-3" />
              Completed
            </div>
          </div>
        );
      case "failed":
        return (
          <div className="top-2 left-2 absolute">
            <div className="flex items-center gap-1 rounded-full bg-red-500 px-2 py-1 text-white text-xs">
              <XIcon className="size-3" />
              Failed
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Drop area */}
      <div
        className="relative flex min-h-52 flex-col items-center not-data-[files]:justify-center overflow-hidden rounded-xl border border-input border-dashed p-4 transition-colors has-[input:focus]:border-ring has-[input:focus]:ring-[3px] has-[input:focus]:ring-ring/50 data-[dragging=true]:bg-accent/50"
        data-dragging={isDragging || undefined}
        data-files={files.length > 0 || undefined}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          {...getInputProps()}
          aria-label="Upload image file"
          className="sr-only"
        />
        {files.length > 0 ? (
          <div className="flex w-full flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate font-medium text-sm">
                Files ({files.length})
                {uploadStatus !== "idle" && (
                  <span className="ml-2 text-muted-foreground text-xs">
                    {uploadStatus === "uploading" && "• Uploading..."}
                    {uploadStatus === "queued" && "• Queued"}
                    {uploadStatus === "processing" && (() => {
                      const completed = jobs.filter((j) => j.status === "completed").length;
                      const failed = jobs.filter((j) => j.status === "failed").length;
                      const total = jobs.length;
                      return total > 0
                        ? `• Processing (${completed + failed}/${total} done)...`
                        : "• Processing...";
                    })()}
                    {uploadStatus === "completed" && "• Completed"}
                    {uploadStatus === "failed" && "• Failed"}
                  </span>
                )}
              </h3>
              <div className="flex gap-2">
                {(uploadStatus === "idle" || uploadStatus === "failed") && (
                  <>
                    <Button onClick={openFileDialog} size="sm" variant="outline">
                      <UploadIcon
                        aria-hidden="true"
                        className="-ms-0.5 size-3.5 opacity-60"
                      />
                      Add files
                    </Button>
                    <Button onClick={handleUploadClick} size="sm">
                      <UploadIcon
                        aria-hidden="true"
                        className="-ms-0.5 size-3.5 opacity-60"
                      />
                      {uploadStatus === "failed" ? "Retry Upload" : "Upload to Server"}
                    </Button>
                    <Button onClick={clearFiles} size="sm" variant="outline">
                      <Trash2Icon
                        aria-hidden="true"
                        className="-ms-0.5 size-3.5 opacity-60"
                      />
                      Remove all
                    </Button>
                  </>
                )}
                {(uploadStatus === "uploading" || uploadStatus === "queued" || uploadStatus === "processing") && (
                  <Button onClick={cancelUpload} size="sm" variant="destructive">
                    <XIcon
                      aria-hidden="true"
                      className="-ms-0.5 size-3.5"
                    />
                    Cancel Upload
                  </Button>
                )}
                {uploadStatus === "completed" && (
                  <Button onClick={clearFiles} size="sm" variant="outline">
                    <Trash2Icon
                      aria-hidden="true"
                      className="-ms-0.5 size-3.5 opacity-60"
                    />
                    Clear
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {files.map((file) => {
                const fileStatus = getFileStatus(file);
                return (
                  <div
                    className="relative flex flex-col rounded-md border bg-background"
                    key={file.id}
                  >
                    {getFilePreview(file)}

                    {renderStatusBadge(fileStatus)}

                    {(uploadStatus === "idle" || uploadStatus === "failed") && (
                      <Button
                        aria-label="Remove image"
                        className="-top-2 -right-2 absolute size-6 rounded-full border-2 border-background shadow-none focus-visible:border-background"
                        onClick={() => removeFile(file.id)}
                        size="icon"
                      >
                        <XIcon className="size-3.5" />
                      </Button>
                    )}

                    <div className="flex min-w-0 flex-col gap-0.5 border-t p-3">
                      <p className="truncate font-medium text-[13px]">
                        {file.file.name}
                      </p>
                      <p className="truncate text-muted-foreground text-xs">
                        {formatBytes(file.file.size)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
            <div
              aria-hidden="true"
              className="mb-2 flex size-11 shrink-0 items-center justify-center rounded-full border bg-background"
            >
              <ImageIcon className="size-4 opacity-60" />
            </div>
            <p className="mb-1.5 font-medium text-sm">Drop your files here</p>
            <p className="text-muted-foreground text-xs">
              Max {maxFiles} files &middot; Up to {maxSizeMB}MB
            </p>
            <Button className="mt-4" onClick={openFileDialog} variant="outline">
              <UploadIcon aria-hidden="true" className="-ms-1 opacity-60" />
              Select images
            </Button>
          </div>
        )}
      </div>
      {errors.length > 0 && (
        <div
          className="flex items-center gap-1 text-destructive text-xs"
          role="alert"
        >
          <AlertCircleIcon className="size-3 shrink-0" />
          <span>{errors[0]}</span>
        </div>
      )}
    </div>
  );
}
