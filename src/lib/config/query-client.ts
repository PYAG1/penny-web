import { QueryClient } from "@tanstack/react-query";

/**
 * Create and configure QueryClient instance
 * with default options for queries and mutations
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Time before data is considered stale (5 minutes)
        staleTime: 1000 * 60 * 5,
        // Time before inactive queries are garbage collected (10 minutes)
        gcTime: 1000 * 60 * 10,
        // Retry failed requests Xtimes
        retry: 1,
        // Retry delay increases exponentially
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        // Refetch on window focus
        refetchOnWindowFocus: false,
        // Refetch on reconnect
        refetchOnReconnect: true,
        // Refetch on mount
        refetchOnMount: true,
      },
      // mutations: {
      //   // Retry failed mutations once
      //   retry: 1,
      //   // Retry delay
      //   retryDelay: 1000,
      // },
    },
  });
}

// Create QueryClient instance
export const queryClient = createQueryClient();
