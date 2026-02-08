// API Response Types
export interface ApiResponse<T = unknown> {
    success: boolean;
    code: string;
    message: string;
    requestId: string | null;
    data: T | null;
}

export interface PaginatedData<T = unknown> {
    items: T[];
    page: number;
    size: number;
    total: number;
}

export type PaginatedApiResponse<T = unknown> = ApiResponse<PaginatedData<T>>;

export interface ApiErrorResponse {
    success: false;
    code: string;
    message: string;
    requestId: string | null;
    data: {
        description?: string;
        [key: string]: unknown;
    } | null;
}


export type Content = {
  id: string;
  type: 'image' | 'webpage' | 'youtube' | 'document';
  url: string | null;
  title: string;
  description: string;
  contentPreview: string | null;
  imageUrl: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  processingAttempts: number;
  metadata: {
    domain?: string;
    favicon?: string;
    author?: string;
    channel?: string;
    duration?: number;
    videoId?: string;
    tags?: string[];
    context?: string;
    originalFilename?: string;
    fileSize?: number;
  };
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
};

// Failed content type
export type FailedContent = {
  id: string;
  type: 'image' | 'webpage' | 'youtube' | 'document';
  url: string | null;
  title: string;
  errorMessage: string | null;
  createdAt: Date;
  processingAttempts: number;
};

// Search result type
export type SearchResult = Content & {
  similarity: number;
  matchedChunk: string;
  matchedSection: string;
};

// Request types
export type CreateUrlRequest = {
  url: string;
  userNote?: string;
};

export type CreateImageRequest = {
  image: File[];
  context?: string;
};

export type SearchRequest = {
  q: string;
  type?: 'image' | 'webpage' | 'youtube' | 'all';
  limit?: number;
};

export type RetryRequest = {
  id: string;
};

// Response types
export type ImageUploadResponse = {
  success: boolean;
  data: {
    processed: number;
    successful: number;
    failed: number;
    results: unknown[];
  };
  message?: string;
};

export type UrlProcessResponse = {
  success: boolean;
  data: {
    content: Content;
    chunksCreated: number;
  };
  message?: string;
};

export type RetryResponse = {
  success: boolean;
  data: {
    contentId: string;
    chunksCreated: number;
  };
  message?: string;
};

export type SearchResponse = {
  success: boolean;
  data: {
    query: string;
    total: number;
    results: SearchResult[];
  };
  message?: string;
};

export type RecentContentResponse = {
  success: boolean;
  data: {
    total: number;
    results: Content[];
  };
  message?: string;
};

export type DocumentUploadResponse = ImageUploadResponse;

export type DocumentListResponse = {
  success: boolean;
  data: {
    total: number;
    contents: Array<{
      id: string;
      type: string;
      title: string;
      description?: string;
      fileUrl?: string;
      status?: string;
      metadata?: {
        pageCount?: number;
        mimeType?: string;
        originalFilename?: string;
        tags?: string[];
      };
      createdAt?: string;
    }>;
  };
  message?: string;
};

// Upload and Job Types
export type UploadStatus = "idle" | "uploading" | "queued" | "processing" | "completed" | "failed";

export type JobProgress = {
  jobId: string;
  batchId: string;
  filename: string;
  fileType: "document" | "image";
  fileSize: number;
  status: UploadStatus;
  progress: number;
  contentId?: string;
  error?: string;
  metadata?: {
    pageCount?: number;
    chunksCreated?: number;
    title?: string;
    tags?: string[];
  };
};

export type BatchInfo = {
  id: string;
  totalFiles: number;
  completedFiles: number;
  failedFiles: number;
  createdAt: string;
};

export type UploadResponse = {
  success: boolean;
  data: {
    batchId: string;
    total: number;
    jobIds: string[];
    streamUrl: string;
  };
};

export type SSEEventType = "initial" | "job:progress" | "job:completed" | "job:failed" | "heartbeat";

export type SSEEvent = {
  type: SSEEventType;
  jobId?: string;
  batchId?: string;
  progress?: number;
  status?: UploadStatus;
  contentId?: string;
  error?: string;
  metadata?: JobProgress["metadata"];
  batch?: BatchInfo;
  jobs?: JobProgress[];
  timestamp?: number;
};

export type UploadMixedFilesRequest = {
  files: File[];
  context?: string;
};

