import { useEffect, useRef, useCallback } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import type { SSEEvent, JobProgress, BatchInfo } from "@/types";
import { GetBatchStatus } from "@/services";
import { QUERY_KEYS } from "@/constants/core";

// ─── Types ───────────────────────────────────────────────────────────

export type JobProgressOptions = {
  batchId: string | null;
  onJobProgress?: (job: JobProgress) => void;
  onJobCompleted?: (job: JobProgress) => void;
  onJobFailed?: (job: JobProgress) => void;
  onBatchCompleted?: (batch: BatchInfo, jobs: JobProgress[]) => void;
  onError?: (error: string) => void;
};

export type JobProgressState = {
  jobs: JobProgress[];
  batch: BatchInfo | null;
  isConnected: boolean;
  error: string | null;
};

const SSE_LAZY_DELAY = 2000;
const SSE_MAX_RETRIES = 3;
const SSE_TIMEOUT = 10 * 60 * 1000; // 10 minutes
const POLL_INTERVAL = 5000;

// ─── Hook ────────────────────────────────────────────────────────────

export function useJobProgress({
  batchId,
  onJobProgress,
  onJobCompleted,
  onJobFailed,
  onBatchCompleted,
  onError,
}: JobProgressOptions): JobProgressState {
  const queryClient = useQueryClient();

  // Stable callback refs to avoid re-triggering the SSE effect
  const callbacksRef = useRef({
    onJobProgress,
    onJobCompleted,
    onJobFailed,
    onBatchCompleted,
    onError,
  });
  callbacksRef.current = {
    onJobProgress,
    onJobCompleted,
    onJobFailed,
    onBatchCompleted,
    onError,
  };

  const eventSourceRef = useRef<EventSource | null>(null);
  const retryCountRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lazyRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sseFailedRef = useRef(false);

  // ─── Query key for this batch ──────────────────────────────────
  const batchQueryKey = [QUERY_KEYS.BATCH_STATUS, batchId] as const;

  // ─── TanStack Query: cache batch state ─────────────────────────
  // This query holds the authoritative state for the batch.
  // SSE events write into this cache, and polling is the fallback.
  const { data: cachedState } = useQuery<JobProgressState>({
    queryKey: batchQueryKey,
    queryFn: async (): Promise<JobProgressState> => {
      if (!batchId) {
        return { jobs: [], batch: null, isConnected: false, error: null };
      }
      // Polling fallback: fetch from REST API
      const res = await GetBatchStatus(batchId);
      return {
        jobs: res.data.jobs,
        batch: res.data.batch,
        isConnected: false,
        error: null,
      };
    },
    enabled: !!batchId,
    // Only poll when SSE has failed
    refetchInterval: sseFailedRef.current ? POLL_INTERVAL : false,
    // Keep data for 30 minutes so tab switches don't lose state
    gcTime: 1000 * 60 * 30,
    staleTime: Infinity, // SSE keeps it fresh; don't auto-refetch
  });

  // Helper to update the query cache
  const updateCache = useCallback(
    (updater: (prev: JobProgressState) => JobProgressState) => {
      queryClient.setQueryData<JobProgressState>(batchQueryKey, (prev) => {
        const fallback: JobProgressState = {
          jobs: [],
          batch: null,
          isConnected: false,
          error: null,
        };
        return updater(prev ?? fallback);
      });
    },
    // batchId is part of batchQueryKey, so this is stable per-batch
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queryClient, batchId],
  );

  // ─── Check if batch is done ────────────────────────────────────
  const checkAllDone = useCallback(
    (jobs: JobProgress[], batch: BatchInfo | null) => {
      const allDone = jobs.every(
        (j) => j.status === "completed" || j.status === "failed",
      );
      if (allDone && batch && jobs.length > 0) {
        callbacksRef.current.onBatchCompleted?.(batch, jobs);
        return true;
      }
      return false;
    },
    [],
  );

  // ─── SSE Connection ────────────────────────────────────────────
  useEffect(() => {
    if (!batchId) {
      // Clean up everything
      if (eventSourceRef.current) {
        console.log("[SSE] batchId cleared, closing SSE connection");
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (lazyRef.current) clearTimeout(lazyRef.current);
      retryCountRef.current = 0;
      sseFailedRef.current = false;
      return;
    }

    const connect = () => {
      const baseURL =
        import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";
      const streamUrl = `${baseURL}/api/jobs/${batchId}/stream`;

      console.log("[SSE] Connecting to:", streamUrl);

      const eventSource = new EventSource(streamUrl);
      eventSourceRef.current = eventSource;

      // ── Timeout: close after 10 minutes ──
      timeoutRef.current = setTimeout(() => {
        console.log("[SSE] Timeout reached, closing connection");
        eventSource.close();
        eventSourceRef.current = null;
        sseFailedRef.current = true;
        updateCache((prev) => ({
          ...prev,
          isConnected: false,
          error: "Connection timed out, falling back to polling",
        }));
      }, SSE_TIMEOUT);

      eventSource.onopen = () => {
        retryCountRef.current = 0;
        updateCache((prev) => ({ ...prev, isConnected: true, error: null }));
      };

      eventSource.onmessage = (event) => {
        try {
          const sseEvent: SSEEvent = JSON.parse(event.data);

          updateCache((prev) => {
            const next = { ...prev };

            switch (sseEvent.type) {
              case "initial": {
                if (sseEvent.batch) next.batch = sseEvent.batch;
                if (sseEvent.jobs) next.jobs = sseEvent.jobs;
                break;
              }

              case "job:progress": {
                if (!sseEvent.jobId) break;
                const updatedJobs = prev.jobs.map((job) =>
                  job.jobId === sseEvent.jobId
                    ? {
                        ...job,
                        progress: sseEvent.progress ?? job.progress,
                        status: sseEvent.status ?? job.status,
                      }
                    : job,
                );
                next.jobs = updatedJobs;

                const updatedJob = updatedJobs.find(
                  (j) => j.jobId === sseEvent.jobId,
                );
                if (updatedJob) {
                  callbacksRef.current.onJobProgress?.(updatedJob);
                }
                break;
              }

              case "job:completed": {
                if (!sseEvent.jobId) break;
                const completedJobs = prev.jobs.map((job) =>
                  job.jobId === sseEvent.jobId
                    ? {
                        ...job,
                        progress: 100,
                        status: "completed" as const,
                        contentId: sseEvent.contentId,
                        metadata: sseEvent.metadata,
                      }
                    : job,
                );
                next.jobs = completedJobs;

                // Use server batch counts if available, otherwise increment
                if (sseEvent.batch) {
                  next.batch = sseEvent.batch;
                } else if (next.batch) {
                  next.batch = {
                    ...next.batch,
                    completedFiles: next.batch.completedFiles + 1,
                  };
                }

                const completedJob = completedJobs.find(
                  (j) => j.jobId === sseEvent.jobId,
                );
                if (completedJob) {
                  callbacksRef.current.onJobCompleted?.(completedJob);
                }

                if (checkAllDone(completedJobs, next.batch)) {
                  console.log("[SSE] Batch completed, closing connection");
                  eventSource.close();
                  eventSourceRef.current = null;
                  if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  next.isConnected = false;
                }
                break;
              }

              case "job:failed": {
                if (!sseEvent.jobId) break;
                const failedJobs = prev.jobs.map((job) =>
                  job.jobId === sseEvent.jobId
                    ? {
                        ...job,
                        status: "failed" as const,
                        error: sseEvent.error,
                      }
                    : job,
                );
                next.jobs = failedJobs;

                if (sseEvent.batch) {
                  next.batch = sseEvent.batch;
                } else if (next.batch) {
                  next.batch = {
                    ...next.batch,
                    failedFiles: next.batch.failedFiles + 1,
                  };
                }

                const failedJob = failedJobs.find(
                  (j) => j.jobId === sseEvent.jobId,
                );
                if (failedJob) {
                  callbacksRef.current.onJobFailed?.(failedJob);
                }

                if (checkAllDone(failedJobs, next.batch)) {
                  console.log("[SSE] Batch completed (with failures), closing connection");
                  eventSource.close();
                  eventSourceRef.current = null;
                  if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  next.isConnected = false;
                }
                break;
              }

              case "heartbeat":
                break;
            }

            return next;
          });
        } catch (error) {
          console.error("[SSE] Error parsing event:", error);
        }
      };

      eventSource.onerror = () => {
        eventSource.close();
        eventSourceRef.current = null;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        if (retryCountRef.current < SSE_MAX_RETRIES) {
          retryCountRef.current++;
          const delay = Math.min(
            1000 * 2 ** retryCountRef.current,
            30000,
          );
          console.log(
            `[SSE] Retry ${retryCountRef.current}/${SSE_MAX_RETRIES} in ${delay}ms`,
          );
          updateCache((prev) => ({
            ...prev,
            isConnected: false,
            error: `Reconnecting (${retryCountRef.current}/${SSE_MAX_RETRIES})...`,
          }));
          setTimeout(connect, delay);
        } else {
          console.log("[SSE] Max retries reached, falling back to polling");
          sseFailedRef.current = true;
          updateCache((prev) => ({
            ...prev,
            isConnected: false,
            error: "SSE failed, using polling fallback",
          }));
          callbacksRef.current.onError?.(
            "SSE connection failed, falling back to polling",
          );
        }
      };
    };

    // Lazy SSE: wait before connecting to let fast uploads finish
    lazyRef.current = setTimeout(connect, SSE_LAZY_DELAY);

    return () => {
      if (lazyRef.current) clearTimeout(lazyRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [batchId, updateCache, checkAllDone]);

  // ─── Polling fallback: fire callbacks when data changes ────────
  useEffect(() => {
    if (!sseFailedRef.current || !cachedState || !batchId) return;

    // When polling, check for completion
    if (cachedState.batch && cachedState.jobs.length > 0) {
      checkAllDone(cachedState.jobs, cachedState.batch);
    }
  }, [cachedState, batchId, checkAllDone]);

  // ─── Return cached state or defaults ───────────────────────────
  return (
    cachedState ?? {
      jobs: [],
      batch: null,
      isConnected: false,
      error: null,
    }
  );
}
