import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { ApiError, extractErrorMessage, formatErrorForLogging } from '@/lib/utils/api';

function createAxiosInstance(): AxiosInstance {
    const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

    const instance = axios.create({
        baseURL: `${baseURL}/api`,
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
    });

    instance.interceptors.response.use(
        (response) => response,
        (error) => {
            if (import.meta.env.DEV) {
                console.error('API Error:', formatErrorForLogging(error));
            }

            // Normalize error for consistent handling
            const userMessage = extractErrorMessage(error);
            const errorInfo = formatErrorForLogging(error);

            throw new ApiError(userMessage, {
                originalError: error,
                code: errorInfo.code,
                status: errorInfo.status,
                requestId: errorInfo.requestId,
            });
        }
    );

    return instance;
}

export const apiClient = createAxiosInstance();
