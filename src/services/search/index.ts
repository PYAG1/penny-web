import { apiClient } from "@/lib/config/axios";
import type { SearchRequest, SearchResponse, RecentContentResponse } from "@/types";

export async function SemanticSearch(
  request: SearchRequest
): Promise<SearchResponse> {
  const res = await apiClient.get<SearchResponse>("/search", {
    params: request,
  });
  return res?.data;
}

export async function GetRecentContent(
  limit: number = 20
): Promise<RecentContentResponse> {
  const res = await apiClient.get<RecentContentResponse>("/search/recent", {
    params: {
      limit,
    },
  });
  return res?.data;
}