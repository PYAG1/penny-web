import {
  YoutubeLogoIcon,
  GlobeIcon,
  ImageIcon,
  FileTextIcon,
  FolderIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { LinkPreview } from "@/components/ui/link-preview";

interface ContentCardProps {
  title: string;
  description?: string;
  type: "image" | "webpage" | "youtube" | "document" | "folder";
  thumbnail?: string;
  url?: string;
  date?: string;
  author?: {
    name: string;
    avatar?: string;
  };
  tags?: string[];
  itemCount?: number;
  variant?: "default" | "stacked";
  className?: string;
}

// -------------------------------------------------------------------
// Shared sub-components
// -------------------------------------------------------------------

function TagList({ tags }: { tags?: string[] }) {
  if (!tags || tags.length === 0) return null;
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          className="rounded-full px-3 py-1 text-xs font-normal"
        >
          {tag}
        </Badge>
      ))}
    </div>
  );
}

// -------------------------------------------------------------------
// Image layout
// -------------------------------------------------------------------

function ImageLayout({
  title,
  thumbnail,
  date,
  author,
  tags = [],
  className,
}: ContentCardProps) {
  const displayTags = tags.slice(0, 2);
  return (
    <div
      className={cn(
        "group relative h-96 overflow-hidden rounded-2xl bg-muted cursor-pointer",
        className
      )}
    >
      {thumbnail ? (
        <img
          src={thumbnail}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center bg-muted">
          <ImageIcon className="size-10 opacity-50 text-green-600" />
        </div>
      )}
      {date && (
        <div className="absolute right-3 top-3 rounded-full bg-foreground/60 px-2.5 py-1 text-xs font-medium text-background backdrop-blur-sm">
          {date}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-foreground/80 to-transparent p-4 pt-12">
        {author && (
          <p className="text-xs font-medium text-background/80">
            {author.name}
          </p>
        )}
        <p className="mt-0.5 text-sm font-medium text-background line-clamp-1">
          {title}
        </p>
        {displayTags.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            {displayTags.map((tag) => (
              <Badge
                key={tag}
                variant="tag-dark"
                className="text-[10px] sm:text-xs"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------------
// Webpage layout
// -------------------------------------------------------------------

function WebpageLayout({
  title,
  description,
  thumbnail,
  url,
  date,
  author,
  tags = [],
  className,
}: ContentCardProps) {
  const displayTags = tags.slice(0, 2);
  const content = (
    <div
      className={cn(
        "group relative flex h-96 flex-col overflow-hidden rounded-2xl border border-border bg-card cursor-pointer",
        className
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-start justify-between p-4 pb-2">
          <h3 className="min-w-0 flex-1 text-base font-semibold text-card-foreground line-clamp-1">
            {title}
          </h3>
          {date && (
            <span className="ml-2 shrink-0 text-xs text-muted-foreground">
              {date}
            </span>
          )}
        </div>
        {description && (
          <p className="px-4 text-xs leading-relaxed text-muted-foreground line-clamp-2">
            {description}
          </p>
        )}
        {thumbnail && (
          <div className="mx-4 mt-3 min-h-0 flex-1 overflow-hidden rounded-lg">
            <img
              src={thumbnail}
              alt={`${title} preview`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        )}
      </div>
      <div className="shrink-0 p-4 pt-2">
        <div className="flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 flex-1 min-w-0">
            <GlobeIcon className="size-3.5 shrink-0 text-blue-600" />
            <span className="text-xs text-muted-foreground line-clamp-1">
              {author?.name || "Web"}
            </span>
          </div>
          {displayTags.length > 0 && (
            <div className="flex items-center gap-1.5 shrink-0">
              {displayTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-[10px] sm:text-xs"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (url) {
    return (
      <LinkPreview url={url}>
        {content}
      </LinkPreview>
    );
  }

  return content;
}

// -------------------------------------------------------------------
// YouTube default (full-width horizontal)
// -------------------------------------------------------------------

function YouTubeDefaultLayout({
  title,
  url,
  date,
  author,
  tags = [],
  className,
}: ContentCardProps) {
  const displayTags = tags.slice(0, 2);
  const content = (
    <div
      className={cn(
        "group flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card px-4 py-4 cursor-pointer transition-colors hover:bg-accent/50",
        className
      )}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF0000]/10">
        <YoutubeLogoIcon className="size-5 text-[#FF0000]" weight="fill" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-sm font-semibold text-card-foreground line-clamp-1">
          {title}
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">{date}</span>
          {author && (
            <div className="flex items-center gap-1.5">
              {author.avatar ? (
                <img
                  src={author.avatar}
                  alt={author.name}
                  className="size-5 rounded-full object-cover"
                />
              ) : (
                <div className="size-5 rounded-full bg-muted flex items-center justify-center text-[8px] font-medium">
                  {author.name.charAt(0)}
                </div>
              )}
              <span className="text-xs text-muted-foreground">
                {author.name}
              </span>
            </div>
          )}
        </div>
      </div>
      {displayTags.length > 0 && <TagList tags={displayTags} />}
    </div>
  );

  if (url) {
    return (
      <LinkPreview url={url}>
        {content}
      </LinkPreview>
    );
  }

  return content;
}

// -------------------------------------------------------------------
// YouTube stacked (vertical with thumbnail)
// -------------------------------------------------------------------

function YouTubeStackedLayout({
  title,
  thumbnail,
  url,
  date,
  className,
}: ContentCardProps) {
  const content = (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card cursor-pointer transition-colors hover:bg-accent/50",
        className
      )}
    >
      {thumbnail && (
        <div className="relative min-h-0 flex-1 overflow-hidden bg-muted">
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/70 backdrop-blur-sm">
              <svg
                viewBox="0 0 24 24"
                className="ml-0.5 h-4 w-4 text-background"
                fill="currentColor"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>
      )}
      <div className="flex items-center gap-3 px-3 py-2.5">
        <YoutubeLogoIcon className="size-4 shrink-0 text-[#FF0000]" weight="fill" />
        <h3 className="min-w-0 flex-1 text-sm font-semibold text-card-foreground line-clamp-1">
          {title}
        </h3>
        <span className="shrink-0 text-xs text-muted-foreground">
          {date}
        </span>
      </div>
    </div>
  );

  if (url) {
    return (
      <LinkPreview url={url}>
        {content}
      </LinkPreview>
    );
  }

  return content;
}

// -------------------------------------------------------------------
// Document/Folder default (full-width horizontal)
// -------------------------------------------------------------------

function DocDefaultLayout({
  title,
  type,
  date,
  tags = [],
  itemCount,
  className,
}: ContentCardProps) {
  const IconComponent = type === "folder" ? FolderIcon : FileTextIcon;
  const iconBg =
    type === "folder"
      ? "bg-amber-50 text-amber-600"
      : "bg-emerald-50 text-emerald-600";
  const displayTags = tags.slice(0, 2);

  return (
    <div
      className={cn(
        "group flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-4 cursor-pointer transition-colors hover:bg-accent/50",
        className
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          iconBg
        )}
      >
        <IconComponent className="size-5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="text-sm font-semibold text-card-foreground line-clamp-1">
          {title}
        </h3>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{date}</span>
          {itemCount && (
            <span className="text-xs text-muted-foreground">
              · {itemCount} items
            </span>
          )}
        </div>
      </div>
      {displayTags.length > 0 && <TagList tags={displayTags} />}
    </div>
  );
}

// -------------------------------------------------------------------
// Document/Folder stacked (centered vertical)
// -------------------------------------------------------------------

function DocStackedLayout({
  title,
  type,
  date,
  tags = [],
  itemCount,
  className,
}: ContentCardProps) {
  const IconComponent = type === "folder" ? FolderIcon : FileTextIcon;
  const iconBg =
    type === "folder"
      ? "bg-amber-50 text-amber-600"
      : "bg-emerald-50 text-emerald-600";
  const displayTags = tags.slice(0, 2);

  return (
    <div
      className={cn(
        "group flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-4 cursor-pointer transition-colors hover:bg-accent/50",
        className
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-xl",
          iconBg
        )}
      >
        <IconComponent className="size-6" />
      </div>
      <div className="flex flex-col items-center gap-1 text-center">
        <h3 className="text-sm font-semibold text-card-foreground line-clamp-1">
          {title}
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>{date}</span>
          {itemCount && <span>· {itemCount} items</span>}
        </div>
      </div>
      {displayTags.length > 0 && <TagList tags={displayTags} />}
    </div>
  );
}

// -------------------------------------------------------------------
// Main ContentCard — switches on type + variant
// -------------------------------------------------------------------

export default function ContentCard(props: ContentCardProps) {
  const { type, variant = "default" } = props;

  switch (type) {
    case "image":
      return <ImageLayout {...props} />;
    case "webpage":
      return <WebpageLayout {...props} />;
    case "youtube":
      return variant === "stacked" ? (
        <YouTubeStackedLayout {...props} />
      ) : (
        <YouTubeDefaultLayout {...props} />
      );
    case "document":
    case "folder":
      return variant === "stacked" ? (
        <DocStackedLayout {...props} />
      ) : (
        <DocDefaultLayout {...props} />
      );
    default:
      return null;
  }
}
