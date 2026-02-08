import { apiClient } from "@/lib/config/axios";
import type { PaginationValidatorType } from "@/lib/validators";
import type { Content, CreateUrlRequest, FailedContent, PaginatedApiResponse, UploadMixedFilesRequest, UploadResponse, UrlProcessResponse } from "@/types";

export async function ProcessUrl(
  request: CreateUrlRequest
): Promise<UrlProcessResponse> {
  const res = await apiClient.post<UrlProcessResponse>("/content/urls", request);
  return res?.data;
}

// export async function GetUrls({
//   page,
//   limit,
// }: Readonly<PaginationValidatorType>): Promise<PaginatedApiResponse<Content>> {
//   const res = await apiClient.get<PaginatedApiResponse<Content>>("/content/urls", {
//     params: {
//       page,
//       limit,
//     },
//   });
//   return res?.data;
// }

export async function GetAllContents({
  page,
  limit,
}: Readonly<PaginationValidatorType>): Promise<PaginatedApiResponse<Content>> {
  const res = await apiClient.get<PaginatedApiResponse<Content>>("/content", {
    params: {
      page,
      limit,
    },
  });
  return res?.data;
}

export async function GetFailedContents({
  page,
  limit,
}: Readonly<PaginationValidatorType>): Promise<PaginatedApiResponse<FailedContent>> {
  const res = await apiClient.get<PaginatedApiResponse<FailedContent>>("/content/failed", {
    params: {
      page,
      limit,
    },
  });
  return res?.data;
}

export async function UploadMixedFiles({
  files,
  context,
}: UploadMixedFilesRequest): Promise<UploadResponse> {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append('file', file);
  });

  if (context) {
    formData.append('context', context);
  }

  const res = await apiClient.post<UploadResponse>("/content/upload", formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res?.data;
}
