import { QUERY_KEYS } from "@/constants/core";
import { GetAllContents } from "@/services/contents";
import ContentCard from "@/components/shared/content-card";
import LibrarySkeleton from "@/components/shared/library-skeleton";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import moment from "moment";
import type { Content } from "@/types";

// Size classification drives the layout algorithm
type CardSize = "tall" | "wide" | "compact";

function getCardSize(item: Content): CardSize {
  switch (item.type) {
    case "image":
      return "tall";
    case "webpage":
      return "tall";
    case "youtube":
      return "wide";
    case "document":
      return "compact";
    default:
      return "compact";
  }
}

// -------------------------------------------------------------------
// Row types for a 3-column grid
// -------------------------------------------------------------------
// All rows render on a 3-column grid (lg). Each row type defines
// how items fill those 3 columns so there are zero empty cells.
//
// | Row Type           | Layout (lg)                                    |
// |--------------------|------------------------------------------------|
// | triple             | 3 tall items, each 1 col                       |
// | pair               | 2 tall items (1 col each) + empty 3rd col      |
// | tall-with-stack    | 1 tall (2 cols) + up to 3 non-tall stacked (1) |
// | compact-row        | 1-3 non-tall items filling columns evenly      |
// | single-tall        | 1 lone tall item spanning full width           |
// -------------------------------------------------------------------

interface GridRow {
  type: "triple" | "pair" | "tall-with-stack" | "compact-row" | "single-tall" | "single-compact";
  items: Content[];
  stackItems?: Content[];
}

const MAX_STACK = 3;

function arrangeIntoRows(items: Content[]): GridRow[] {
  const rows: GridRow[] = [];
  let i = 0;

  while (i < items.length) {
    const item = items[i];
    const size = getCardSize(item);

    if (size === "tall") {
      // Priority 1: triple — 3 consecutive tall items
      if (
        i + 2 < items.length &&
        getCardSize(items[i + 1]) === "tall" &&
        getCardSize(items[i + 2]) === "tall"
      ) {
        rows.push({ type: "triple", items: [items[i], items[i + 1], items[i + 2]] });
        i += 3;
        continue;
      }

      // Priority 2: pair — 2 consecutive tall items
      if (i + 1 < items.length && getCardSize(items[i + 1]) === "tall") {
        rows.push({ type: "pair", items: [items[i], items[i + 1]] });
        i += 2;
        continue;
      }

      // Priority 3: tall-with-stack — 1 tall + up to MAX_STACK non-tall
      const stackItems: Content[] = [];
      let j = i + 1;
      while (
        j < items.length &&
        getCardSize(items[j]) !== "tall" &&
        stackItems.length < MAX_STACK
      ) {
        stackItems.push(items[j]);
        j++;
      }

      if (stackItems.length > 0) {
        rows.push({ type: "tall-with-stack", items: [item], stackItems });
        i = j;
      } else {
        // Nothing to pair or stack — lone tall at end
        rows.push({ type: "single-tall", items: [item] });
        i++;
      }
    } else {
      // Non-tall: collect up to 3 consecutive non-tall items
      const compactItems: Content[] = [item];
      let j = i + 1;
      while (
        j < items.length &&
        getCardSize(items[j]) !== "tall" &&
        compactItems.length < 3
      ) {
        compactItems.push(items[j]);
        j++;
      }

      // If only 1 item, make it full-width as "single-compact"
      if (compactItems.length === 1) {
        rows.push({ type: "single-compact", items: compactItems });
      } else {
        rows.push({ type: "compact-row", items: compactItems });
      }
      i = j;
    }
  }

  return rows;
}

// Helper to build card props from a Content item
function cardProps(item: Content) {
  return {
    type: item.type,
    title: item.title,
    thumbnail: item.imageUrl || undefined,
    url: item.url || undefined,
    date: moment(item.createdAt).format("MMM D"),
    author: item.metadata?.channel
      ? {
          name: item.metadata.channel,
          avatar:
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&face",
        }
      : undefined,
    tags: item.metadata?.tags,
  };
}

export default function Library() {
  const Route = getRouteApi("/");
  const { page, limit } = Route.useSearch();
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.CONTENTS, page, limit] as const,
    queryFn: () => GetAllContents({ page, limit }),
  });

  if (isLoading) {
    return <LibrarySkeleton />;
  }

  const contents = data?.data?.items || [];
  const rows = arrangeIntoRows(contents);

  return (
    <div className="w-full max-w-7xl mx-auto p-3 sm:p-4">
      <div className="flex flex-col gap-4">
        {rows.map((row, rowIndex) => {
          // Triple: 3 tall items, each takes 1 column
          if (row.type === "triple") {
            return (
              <div
                key={`row-${rowIndex}`}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {row.items.map((item) => (
                  <div key={item.id}>
                    <ContentCard {...cardProps(item)} />
                  </div>
                ))}
              </div>
            );
          }

          // Pair: 2 tall items side by side
          if (row.type === "pair") {
            return (
              <div
                key={`row-${rowIndex}`}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {row.items.map((item) => (
                  <div key={item.id}>
                    <ContentCard {...cardProps(item)} />
                  </div>
                ))}
              </div>
            );
          }

          // Tall-with-stack: tall item (2 cols) + stacked non-tall (1 col)
          if (row.type === "tall-with-stack") {
            const tallItem = row.items[0];
            const stackItems = row.stackItems || [];
            return (
              <div
                key={`row-${rowIndex}`}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div className="sm:col-span-1 lg:col-span-2">
                  <ContentCard {...cardProps(tallItem)} className="h-96" />
                </div>
                <div className="flex h-96 flex-col gap-3">
                  {stackItems.map((stackItem) => (
                    <div key={stackItem.id} className="min-h-0 flex-1">
                      <ContentCard
                        {...cardProps(stackItem)}
                        variant="stacked"
                        className="h-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          // Single-tall: lone tall item at the end, reduced height
          if (row.type === "single-tall") {
            return (
              <div key={`row-${rowIndex}`}>
                <ContentCard {...cardProps(row.items[0])} className="h-64" />
              </div>
            );
          }

          // Single-compact: lone non-tall item, full width
          if (row.type === "single-compact") {
            return (
              <div key={`row-${rowIndex}`}>
                <ContentCard {...cardProps(row.items[0])} />
              </div>
            );
          }

          // Compact-row: 2-3 non-tall items filling columns evenly
          return (
            <div
              key={`row-${rowIndex}`}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {row.items.map((item) => (
                <div key={item.id}>
                  <ContentCard {...cardProps(item)} />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
