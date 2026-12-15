import { StrictMode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import useInfinitePaper from "../index";

const buildItems = (page: number, pageSize: number) =>
  Array.from({ length: pageSize }, (_, idx) => `Item-${page}-${idx}`);

describe("useInfinitePaper", () => {
  it("loads the initial window and exposes pagination data", async () => {
    const fetchPage = vi.fn(async (page: number) => buildItems(page, 3));

    const { result } = renderHook(() =>
      useInfinitePaper<string>({
        pageSize: 3,
        totalPages: 4,
        windowSize: 2,
        fetchPage,
      })
    );

    await waitFor(() => expect(fetchPage).toHaveBeenCalledTimes(2));
    expect(result.current.items).toHaveLength(6);
    expect(result.current.hasNextPage).toBe(true);
    expect(
      result.current.paginationItems.find(
        (item) => item.type === "page" && item.page === 1
      )?.isCurrent
    ).toBe(true);
  });

  it("re-centers the window when the visible range shifts", async () => {
    const fetchPage = vi.fn(async (page: number) => buildItems(page, 2));

    const { result } = renderHook(() =>
      useInfinitePaper<string>({
        pageSize: 2,
        totalPages: 5,
        windowSize: 2,
        fetchPage,
      })
    );

    await waitFor(() => expect(fetchPage).toHaveBeenCalledTimes(2));

    act(() => {
      result.current.handleVisibleRange(2, 3);
    });

    await waitFor(() => expect(result.current.currentPage).toBe(2));
    expect(result.current.maxAccessiblePage).toBeGreaterThanOrEqual(2);
    expect(result.current.pageWindow.startPage).toBe(1);
    expect(result.current.pageWindow.endPage).toBe(2);
  });

  it("advances when the infinite scroll sentinel becomes visible", async () => {
    const fetchPage = vi.fn(async (page: number) => buildItems(page, 4));

    const { result } = renderHook(() =>
      useInfinitePaper<string>({
        pageSize: 4,
        totalPages: 3,
        windowSize: 2,
        fetchPage,
      })
    );

    await waitFor(() => expect(fetchPage).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.isFetching).toBe(false));

    await act(async () => {
      await result.current.infiniteScrollOptions.onVisible();
    });

    await waitFor(() => expect(result.current.currentPage).toBe(2), { timeout: 3000 });
    expect(result.current.paginationItems.some((item) => item.page === 2)).toBe(
      true
    );
    expect(result.current.maxAccessiblePage).toBeGreaterThanOrEqual(2);
  });

  it("loads concurrent delayed pages independently under StrictMode", async () => {
    const resolve = new Map<number, (items: string[]) => void>();
    const fetchPage = vi.fn((page: number) =>
      new Promise<string[]>((done) => resolve.set(page, done))
    );
    const { result } = renderHook(
      () => useInfinitePaper({ pageSize: 2, totalPages: 2, fetchPage }),
      { wrapper: StrictMode }
    );

    await waitFor(() => expect(fetchPage).toHaveBeenCalledTimes(2));
    await act(async () => resolve.get(2)!(buildItems(2, 2)));
    expect(result.current.pages.get(2)?.status).toBe("loaded");
    expect(result.current.isFetching).toBe(true);
    await act(async () => resolve.get(1)!(buildItems(1, 2)));
    expect(result.current.items.map(({ item }) => item)).toEqual([
      ...buildItems(1, 2), ...buildItems(2, 2),
    ]);
    expect(result.current.isFetching).toBe(false);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("ignores an evicted request when revisiting its page", async () => {
    const pageOneRequests: ((items: string[]) => void)[] = [];
    const fetchPage = vi.fn(async (page: number) =>
      page === 1
        ? new Promise<string[]>((done) => pageOneRequests.push(done))
        : buildItems(page, 2)
    );
    const { result } = renderHook(() =>
      useInfinitePaper({ pageSize: 2, totalPages: 100, windowSize: 3, fetchPage })
    );

    await waitFor(() => expect(pageOneRequests).toHaveLength(1));
    await act(async () => { await result.current.scrollToPage(80); });
    await waitFor(() => expect(result.current.pages.get(80)?.status).toBe("loaded"));
    expect([...result.current.pages.keys()]).toEqual([79, 80, 81]);
    expect(fetchPage.mock.calls.map(([page]) => page)).toEqual([1, 2, 3, 79, 80, 81]);

    await act(async () => { await result.current.scrollToPage(1); });
    await waitFor(() => expect(pageOneRequests).toHaveLength(2));
    await act(async () => pageOneRequests[0](["obsolete"]));
    expect(result.current.pages.get(1)?.status).toBe("loading");
    await act(async () => pageOneRequests[1](buildItems(1, 2)));
    expect(result.current.pages.get(1)?.items).toEqual(buildItems(1, 2));
  });

  it("leaves an error available for explicit retry", async () => {
    const fetchPage = vi.fn(() => Promise.resolve(buildItems(1, 2)));
    const error = new Error("offline");
    fetchPage.mockRejectedValueOnce(error);
    const { result } = renderHook(() =>
      useInfinitePaper({ pageSize: 2, totalPages: 1, fetchPage })
    );

    await waitFor(() => expect(result.current.pages.get(1)?.error).toBe(error));
    expect(result.current.isFetching).toBe(false);
    expect(fetchPage).toHaveBeenCalledTimes(1);
    await act(async () => result.current.reloadPage(1));
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(result.current.pages.get(1)?.status).toBe("loaded");
  });
});
