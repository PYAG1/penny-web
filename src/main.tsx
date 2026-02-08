import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import "./index.css";
import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { queryClient } from "./lib/config/query-client";
import { QueryClientProvider } from "@tanstack/react-query";

// Create a new router instance with context
export const router = createRouter({
  routeTree,
  context: {
    queryClient: undefined!, // We'll set this in React-land
  },
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
 <QueryClientProvider client={queryClient}>
      <RouterProvider 
        router={router} 
      />
      </QueryClientProvider>
    </StrictMode>,
  );
}
