import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types';

/**
 * Custom API Error class with typed properties
 */
export class ApiError extends Error {
    public readonly originalError?: AxiosError;
    public readonly code?: string;
    public readonly status?: number;
    public readonly requestId?: string;

    constructor(
        message: string,
        options?: {
            originalError?: AxiosError;
            code?: string;
            status?: number;
            requestId?: string;
        }
    ) {
        super(message);
        this.name = 'ApiError';
        this.originalError = options?.originalError;
        this.code = options?.code;
        this.status = options?.status;
        this.requestId = options?.requestId;

        if ('captureStackTrace' in Error) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (Error as any).captureStackTrace(this, ApiError);
        }
    }
}

/**
 * Type guard to check if error is an AxiosError
 */
function isAxiosError(error: unknown): error is AxiosError {
    return (
        typeof error === 'object' &&
        error !== null &&
        'isAxiosError' in error &&
        error.isAxiosError === true
    );
}

/**
 * Extract description from API error data
 */
function getApiErrorDescription(error: AxiosError<ApiErrorResponse>): string | null {
    const data = error.response?.data?.data;
    if (
        data &&
        typeof data === 'object' &&
        'description' in data &&
        typeof data.description === 'string'
    ) {
        return data.description;
    }
    return null;
}

/**
 * Get network-specific error messages
 */
function getNetworkErrorMessage(error: AxiosError): string | null {
    if (error.code === 'ERR_NETWORK') {
        return 'Network error. Please check your connection.';
    }

    if (error.code === 'ECONNABORTED') {
        return 'Request timeout. Please try again.';
    }

    return null;
}

/**
 * Get HTTP status-based error messages
 */
function getHttpStatusMessage(status?: number): string | null {
    if (!status) {
        return null;
    }

    const statusMessages: Record<number, string> = {
        400: 'Bad request. Please check your input.',
        401: 'Unauthorized. Please login again.',
        403: 'Access forbidden.',
        404: 'Resource not found.',
        500: 'Server error. Please try again later.',
        503: 'Service unavailable. Please try again later.',
    };

    return statusMessages[status] || `Request failed with status ${status}`;
}

/**
 * Extract message from Axios error
 */
function extractAxiosErrorMessage(error: AxiosError<ApiErrorResponse>): string {
    // Check for API error response with data.description
    const description = getApiErrorDescription(error);
    if (description) {
        return description;
    }

    // Check for API error response with message
    if (error.response?.data?.message) {
        return error.response.data.message;
    }

    // Check for network/timeout errors
    const networkError = getNetworkErrorMessage(error);
    if (networkError) {
        return networkError;
    }

    // HTTP status based messages
    const statusMessage = getHttpStatusMessage(error.response?.status);
    if (statusMessage) {
        return statusMessage;
    }

    // Fallback to axios error message
    return error.message || 'An unexpected error occurred';
}

/**
 * Extract error message from API error response
 * Handles the standard API error format with fallbacks
 */
export function extractErrorMessage(error: unknown): string {
    if (!error) {
        return 'An unexpected error occurred';
    }

    if (isAxiosError(error)) {
        return extractAxiosErrorMessage(error as AxiosError<ApiErrorResponse>);
    }

    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === 'string') {
        return error;
    }

    return 'An unexpected error occurred';
}

/**
 * Format error for logging purposes
 */
export function formatErrorForLogging(error: unknown): {
    message: string;
    code?: string;
    status?: number;
    requestId?: string;
} {
    const message = extractErrorMessage(error);

    if (isAxiosError(error)) {
        const axiosError = error as AxiosError<ApiErrorResponse>;
        return {
            message,
            code: axiosError.response?.data?.code || axiosError.code,
            status: axiosError.response?.status,
            requestId: axiosError.response?.data?.requestId || undefined,
        };
    }

    return { message };
}
