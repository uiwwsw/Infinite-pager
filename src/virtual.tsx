import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Pagination, useInfinitePaper } from "./index";

export interface VirtualPaperProps<T> {
  totalItems: number;
  pageSize: number;
  fetchPage: (page: number) => Promise<T[]>;
  estimateSize: (index: number) => number;
  renderItem: (item: T, index: number) => ReactNode;
  initialPage?: number;
  windowSize?: number;
  style?: CSSProperties;
  renderControls?: (controls: {
    currentPage: number;
    jump: (page: number) => void;
    cacheSize: number;
  }) => ReactNode;
}

export function VirtualPaper<T>({
  totalItems,
  pageSize,
  fetchPage,
  estimateSize,
  renderItem,
  initialPage = 1,
  windowSize = 10,
  style,
  renderControls,
}: VirtualPaperProps<T>) {
  if (!Number.isSafeInteger(totalItems) || totalItems < 0 ||
      !Number.isSafeInteger(pageSize) || pageSize < 1 ||
      !Number.isSafeInteger(windowSize) || windowSize < 1) {
    throw new RangeError("VirtualPaper needs a nonnegative item count and positive page and window sizes.");
  }

  const totalPages = Math.ceil(totalItems / pageSize);
  const firstPage = Math.max(1, Math.min(totalPages, Number.isSafeInteger(initialPage) ? initialPage : 1));
  const scrollElement = useRef<HTMLDivElement>(null);
  const pendingIndex = useRef<number | null>(null);
  const initialized = useRef(false);
  const reportedRange = useRef<{ start: number; end: number }>();

  const paper = useInfinitePaper({ pageSize, totalPages, fetchPage, initialPage: firstPage, windowSize });
  const { scrollToPage, handleVisibleRange } = paper;
  const virtualizer = useVirtualizer({
    count: totalItems,
    getScrollElement: () => scrollElement.current,
    estimateSize,
    overscan: 5,
  });

  const jump = useCallback((page: number) => {
    if (!totalPages || !Number.isSafeInteger(page)) return;
    const targetPage = Math.max(1, Math.min(totalPages, page));
    const index = (targetPage - 1) * pageSize;
    pendingIndex.current = index;
    void scrollToPage(targetPage);
    virtualizer.scrollToIndex(index, { align: "start" });
  }, [pageSize, scrollToPage, totalPages, virtualizer]);

  useEffect(() => {
    if (initialized.current || !totalPages) return;
    initialized.current = true;
    if (firstPage > 1) jump(firstPage);
  }, [firstPage, jump, totalPages]);

  const rows = virtualizer.getVirtualItems();
  const { startIndex, endIndex } = virtualizer.range ?? {};

  useEffect(() => {
    if (startIndex === undefined || endIndex === undefined) return;
    const target = pendingIndex.current;
    if (target !== null && (target < startIndex || target > endIndex)) return;

    const element = scrollElement.current;
    const atBottom = element && endIndex === totalItems - 1 &&
      element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
    const start = atBottom ? Math.max(startIndex, (totalPages - 1) * pageSize) : startIndex;
    const previous = reportedRange.current;
    if (target === null && previous?.start === start && previous.end === endIndex) return;

    pendingIndex.current = null;
    reportedRange.current = { start, end: endIndex };
    handleVisibleRange(start, endIndex, "global");
  }, [startIndex, endIndex, handleVisibleRange, pageSize, totalItems, totalPages]);

  return (
    <div style={{ height: 480, ...style, display: "flex", flexDirection: "column" }}>
      <div
        ref={scrollElement}
        style={{ flex: 1, minHeight: 0, overflow: "auto", overflowAnchor: "none" }}
        data-testid="virtual-paper-container"
      >
        <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
          {rows.map(({ index, key, start, size }) => {
            const page = Math.floor(index / pageSize) + 1;
            const record = paper.pages.get(page);
            const item = record?.items?.[index % pageSize];
            const loaded = record?.status === "loaded" && item !== undefined;
            return (
              <div
                key={key}
                ref={virtualizer.measureElement}
                data-index={index}
                style={{ position: "absolute", inset: "0 0 auto", transform: `translateY(${start}px)` }}
              >
                {loaded ? renderItem(item, index) : (
                  <div style={{ minHeight: size }}>
                    {record?.status === "error" ? (
                      <button type="button" onClick={() => paper.reloadPage(page)}>
                        Retry page {page}
                      </button>
                    ) : "Loading…"}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <Pagination items={paper.paginationItems} onPageChange={jump} />
      {renderControls?.({ currentPage: totalPages ? paper.currentPage : 0, jump, cacheSize: paper.pages.size })}
    </div>
  );
}
