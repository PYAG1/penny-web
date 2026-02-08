import { apiClient } from "@/lib/config/axios";
import type { BatchInfo, JobProgress } from "@/types";

export async function GetBatchStatus(batchId: string): Promise<{
  success: boolean;
  data: {
    batch: BatchInfo;
    jobs: JobProgress[];
  };
}> {
  const res = await apiClient.get(`/jobs/${batchId}`);
  return res?.data;
}

export async function GetJobStatus(jobId: string): Promise<{
  success: boolean;
  data: JobProgress;
}> {
  const res = await apiClient.get(`/jobs/job/${jobId}`);
  return res?.data;
}
