"use client";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";

import { encode } from "qss";
import React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";

import { cn } from "@/lib/utils";
import { GlobeIcon } from "@phosphor-icons/react";
import { YoutubeLogoIcon } from "@phosphor-icons/react";

type LinkPreviewProps = {
  children: React.ReactNode;
  url: string;
  className?: string;
  width?: number;
  height?: number;
  quality?: number;
  layout?: string;
} & (
  | { isStatic: true; imageSrc: string }
  | { isStatic?: false; imageSrc?: never }
);

// Utility to detect YouTube URLs
function isYouTubeUrl(url: string): boolean {
  return /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)/.test(url);
}

// Extract YouTube video ID from URL
function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&]+)/,
    /(?:youtu\.be\/)([^?]+)/,
    /(?:youtube\.com\/embed\/)([^?]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

// Get domain from URL
function getDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export const LinkPreview = ({
  children,
  url,
  className,
  width = 400,
  height = 225,
  isStatic = false,
  imageSrc = "",
}: LinkPreviewProps) => {
  const [isOpen, setOpen] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  const isYouTube = isYouTubeUrl(url);
  const videoId = isYouTube ? getYouTubeVideoId(url) : null;
  const domain = getDomain(url);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  let src;
  if (!isStatic) {
    if (isYouTube && videoId) {
      src = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    } else {
      const params = encode({
        url,
        screenshot: true,
        meta: false,
        embed: "screenshot.url",
        colorScheme: "dark",
        "viewport.isMobile": false,
        "viewport.deviceScaleFactor": 1,
        "viewport.width": width * 2,
        "viewport.height": height * 2,
      });
      src = `https://api.microlink.io/?${params}`;
    }
  } else {
    src = imageSrc;
  }

  const springConfig = { stiffness: 100, damping: 15 };
  const x = useMotionValue(0);
  const translateX = useSpring(x, springConfig);

  const handleMouseMove = (event: React.MouseEvent) => {
    const targetRect = (event.target as HTMLElement).getBoundingClientRect();
    const eventOffsetX = event.clientX - targetRect.left;
    const offsetFromCenter = (eventOffsetX - targetRect.width / 2) / 2;
    x.set(offsetFromCenter);
  };

  return (
    <>
      {isMounted && !isStatic ? (
        <link rel="preload" as="image" href={src} />
      ) : null}

      <HoverCardPrimitive.Root
        openDelay={50}
        closeDelay={100}
        onOpenChange={(open) => {
          setOpen(open);
        }}
      >
        <HoverCardPrimitive.Trigger
          asChild
          onMouseMove={handleMouseMove}
          className={cn(className)}
        >
          <div className="inline-block w-full">
            {children}
          </div>
        </HoverCardPrimitive.Trigger>

        <HoverCardPrimitive.Content
          className="[transform-origin:var(--radix-hover-card-content-transform-origin)] z-50"
          side="top"
          align="center"
          sideOffset={10}
        >
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.6 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                  },
                }}
                exit={{ opacity: 0, y: 20, scale: 0.6 }}
                className="shadow-xl rounded-xl"
                style={{
                  x: translateX,
                }}
              >
                <div className="overflow-hidden rounded-xl border-2 border-border bg-card shadow-2xl">
                  {/* Preview Image/Video */}
                  <div
                    className="relative bg-muted"
                    style={{ width: `${width}px`, height: `${height}px` }}
                  >
                    {!imageError ? (
                      <>
                        <img
                          src={src}
                          width={width}
                          height={height}
                          className={cn(
                            "h-full w-full object-cover transition-opacity duration-300",
                            imageLoaded ? "opacity-100" : "opacity-0"
                          )}
                          alt="preview image"
                          onLoad={() => setImageLoaded(true)}
                          onError={() => setImageError(true)}
                        />
                        {!imageLoaded && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted-foreground/20 border-t-muted-foreground" />
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4">
                        {isYouTube ? (
                          <YoutubeLogoIcon className="h-12 w-12 text-[#FF0000]" weight="fill" />
                        ) : (
                          <GlobeIcon className="h-12 w-12 text-blue-600" />
                        )}
                        <p className="text-xs text-muted-foreground text-center">
                          Preview unavailable
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Link Info Footer */}
                  <div className="flex items-center gap-2 border-t border-border bg-card px-3 py-2">
                    {isYouTube ? (
                      <>
                        <YoutubeLogoIcon className="h-4 w-4 shrink-0 text-[#FF0000]" weight="fill" />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-card-foreground">
                          YouTube
                        </span>
                      </>
                    ) : (
                      <>
                        <GlobeIcon className="h-4 w-4 shrink-0 text-blue-600" />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-card-foreground">
                          {domain}
                        </span>
                      </>
                    )}
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open →
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </HoverCardPrimitive.Content>
      </HoverCardPrimitive.Root>
    </>
  );
};
