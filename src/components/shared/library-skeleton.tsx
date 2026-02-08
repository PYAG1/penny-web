import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

function SkeletonCard({ isFullWidth = false }: { isFullWidth?: boolean }) {
  return (
    <div
      className={cn(
        "bg-background border shadow-sm rounded-xl overflow-hidden",
        isFullWidth ? "col-span-2" : "col-span-1"
      )}
    >
      {isFullWidth ? (
        // Full width card skeleton (for youtube, webpage, document, folder)
        <div className="flex gap-4 p-3">
          <Skeleton className="shrink-0 w-28 h-20 rounded" />
          <div className="flex-1 flex flex-col justify-between py-0.5">
            <Skeleton className="h-4 w-3/4" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-4 rounded" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        </div>
      ) : (
        // Image card skeleton
        <div className="relative h-96">
          <Skeleton className="w-full h-full rounded-none" />
          <div className="absolute top-3 right-3">
            <Skeleton className="w-12 h-6 rounded-full" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <Skeleton className="h-4 w-3/4 mb-2 bg-white/30" />
            <div className="flex gap-1.5">
              <Skeleton className="h-6 w-16 rounded-full bg-white/20" />
              <Skeleton className="h-6 w-20 rounded-full bg-white/20" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LibrarySkeleton() {
  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <div className="grid grid-cols-2 auto-rows-auto gap-3">
        <SkeletonCard isFullWidth={false} />
        <SkeletonCard isFullWidth={false} />
        <SkeletonCard isFullWidth />
        <SkeletonCard isFullWidth />
        <SkeletonCard isFullWidth />
        <SkeletonCard isFullWidth />
      </div>
    </div>
  );
}
