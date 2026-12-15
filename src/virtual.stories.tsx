import type { Meta, StoryObj } from "@storybook/react";
import { useCallback, useState } from "react";
import { VirtualPaper } from "./virtual";

const totalItems = 10_001;
const pageSize = 20;
const totalPages = Math.ceil(totalItems / pageSize);

function DemoList() {
  const [requests, setRequests] = useState<number[]>([]);
  const fetchPage = useCallback(async (page: number) => {
    setRequests((previous) => [...previous, page]);
    await new Promise((resolve) => setTimeout(resolve, 200));
    const start = (page - 1) * pageSize;
    return Array.from({ length: Math.min(pageSize, totalItems - start) }, (_, index) => start + index + 1);
  }, []);

  return (
    <VirtualPaper
      totalItems={totalItems}
      pageSize={pageSize}
      windowSize={5}
      fetchPage={fetchPage}
      estimateSize={() => 80}
      renderItem={(item) => (
        <div style={{ height: [50, 80, 120][item % 3], display: "grid", alignItems: "center", borderBottom: "1px solid #ddd" }}>
          Item {item}
        </div>
      )}
      renderControls={({ currentPage, jump, cacheSize }) => (
        <div>
          <p>Page {currentPage} of {totalPages} · {cacheSize} cached pages</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            jump(Number(new FormData(event.currentTarget).get("page")));
          }}>
            <label>Page <input name="page" type="number" min={1} max={totalPages} required /></label>
            <button type="submit">Go</button>
            <button type="button" onClick={() => jump(80)}>Jump to page 80</button>
          </form>
          <p>Requests ({requests.length}) · {requests.slice(-10).join(", ")}</p>
        </div>
      )}
    />
  );
}

const meta = { title: "Virtual/VirtualPaper" } satisfies Meta;
export default meta;

export const Demo: StoryObj<typeof meta> = { render: () => <DemoList /> };
