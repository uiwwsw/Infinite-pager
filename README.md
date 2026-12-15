# Infinite Paper 📜

[![npm version](https://img.shields.io/npm/v/%40uiwwsw%2Finfinite-paper?style=flat-square)](https://www.npmjs.com/package/@uiwwsw/infinite-paper)
[![npm monthly downloads](https://img.shields.io/npm/dm/%40uiwwsw%2Finfinite-paper?style=flat-square)](https://www.npmjs.com/package/@uiwwsw/infinite-paper)
[![npm package license](https://img.shields.io/npm/l/%40uiwwsw%2Finfinite-paper?style=flat-square)](https://www.npmjs.com/package/@uiwwsw/infinite-paper)
[![Release checks and publish](https://img.shields.io/github/actions/workflow/status/uiwwsw/Infinite-pager/ci.yml?event=push&label=release&style=flat-square)](https://github.com/uiwwsw/Infinite-pager/actions/workflows/ci.yml)

[**🚀 Live Demo**](https://infinite-pager.vercel.app/)

Infinite Paper adds numbered navigation to a continuous React list. Use `VirtualPaper` for variable-height virtualization or `useInfinitePaper` to connect a custom renderer.

---

## 🌏 Language / 언어

- [English](#english)
- [한국어 (Korean)](#한국어-korean)

---

<a name="english"></a>
## English

### Features

- **🧠 Smart Memory Management**: Keeps only a configurable "window" of pages in memory. No more crashing the browser with 10,000 DOM nodes.
- **🔄 Bi-directional Sync**: Scrolling updates the pagination; clicking pagination updates the scroll position.
- **⚡ All-in-One Mode**: Simply provide `itemHeight`, and the hook automatically handles scroll listeners, spacers, and infinite loading triggers.
- **🚀 Performance Optimized**: Batched state updates and efficient re-rendering strategies.
- **🧩 Headless & Flexible**: Works with `react-window`, `react-virtual`, or standard CSS overflow scrolling.
- **🛒 Amazon-style Pagination**: Includes logic for "1 ... 4 5 6 ... 100" style pagination controls.
- **📦 VirtualPaper Component**: A drop-in virtualized list component via `@uiwwsw/infinite-paper/virtual` named export. Powered by `@tanstack/react-virtual` with variable-height support, exact last page handling, bounded cache, and built-in pagination controls.

### Installation

```bash
npm install @uiwwsw/infinite-paper
# or
yarn add @uiwwsw/infinite-paper
# or
pnpm add @uiwwsw/infinite-paper
```

### Usage (Recommended: All-in-One Mode)

Simply verify your item height and pass it to the hook. It will give you `containerRef`, `topSpacerHeight`, and `bottomSpacerHeight` to render.

```tsx
import useInfinitePaper, { Pagination } from "@uiwwsw/infinite-paper";

function App() {
  const { 
    items, 
    paginationItems, 
    setPage, 
    containerRef, 
    topSpacerHeight, 
    bottomSpacerHeight 
  } = useInfinitePaper({
    pageSize: 20,
    totalPages: 100,
    itemHeight: 50, // Providing this enables Auto-Scroll & Spacers
    fetchPage: async (page) => {
      const res = await fetch(`/api/items?page=${page}`);
      return res.json();
    }
  });

  return (
    <div>
      {/* Scroll Container */}
      <div 
        ref={containerRef} 
        style={{ height: 500, overflow: 'auto', overflowAnchor: 'none' }}
      >
        <div style={{ height: topSpacerHeight }} />
        
        {items.map(item => (
           <div key={item.globalIndex} style={{ height: 50 }}>
             {item.item}
           </div>
        ))}
        
        <div style={{ height: bottomSpacerHeight }} />
      </div>

      {/* Pagination Controls */}
      <Pagination 
        items={paginationItems} 
        onPageChange={setPage} 
      />
    </div>
  );
}
```

### VirtualPaper (Drop-in Virtualized List)

A ready-to-use virtualized list component exported from `@uiwwsw/infinite-paper/virtual`. It handles variable-height items, async loading with known total, exact last page, bounded cache, and pagination controls out of the box.

```tsx
import { VirtualPaper } from "@uiwwsw/infinite-paper/virtual";

const totalItems = 10_001;
const pageSize = 20;

async function fetchPage(page: number) {
  const start = (page - 1) * pageSize;
  return Array.from(
    { length: Math.min(pageSize, totalItems - start) },
    (_, index) => start + index + 1
  );
}

export default function App() {
  return (
    <VirtualPaper
      totalItems={totalItems}
      pageSize={pageSize}
      fetchPage={fetchPage}
      estimateSize={() => 80}
      renderItem={(item) => (
        <div style={{ height: item % 2 ? 56 : 104 }}>Item {item}</div>
      )}
      style={{ height: "70vh" }}
      renderControls={({ jump }) => (
        <button type="button" onClick={() => jump(80)}>Jump to page 80</button>
      )}
    />
  );
}
```

**Key Props for `VirtualPaper`:**
| Prop | Type | Description |
|------|------|-------------|
| `totalItems` | `number` | Total number of items (known upfront) |
| `pageSize` | `number` | Items per page |
| `fetchPage` | `(page: number) => Promise<T[]>` | Async page loader |
| `estimateSize` | `(index: number) => number` | Variable height estimator for virtualization |
| `renderItem` | `(item: T, index: number) => React.ReactNode` | Row renderer |
| `initialPage` | `number` (optional) | Starting page (default: 1) |
| `windowSize` | `number` (optional) | Pages to keep in memory (default: 10) |
| `style` | `React.CSSProperties` (optional) | Container style (default height: 480px) |
| `renderControls` | `({ currentPage, jump, cacheSize }) => React.ReactNode` (optional) | Additional controls below the built-in pagination |

**Behavior:**
- Continuous list with variable heights via `@tanstack/react-virtual`
- Async loading with known `totalItems` and exact last page (handles remainder)
- Bounded cache: keeps only `windowSize` pages in memory
- Built-in numbered pagination and optional extra controls via `renderControls`
- Storybook demo included (run `npm run storybook`)

### Headless Hook (`useInfinitePaper`)

For full control, use the headless hook directly. See the [All-in-One Mode](#usage-recommended-all-in-one-mode) example above. The hook returns:

- `items` — flattened window items with `globalIndex`, `isPlaceholder`, etc.
- `paginationItems` — Amazon-style pagination array
- `setPage(page)` — jump to page (auto-scrolls if `itemHeight` provided)
- `containerRef` / `sentinelRef` — attach to scroll container and bottom sentinel
- `topSpacerHeight` / `bottomSpacerHeight` — for spacer divs when using `itemHeight`
- `handleVisibleRange(start, stop, type)` — call from your virtualizer's `onRangeChange`
- `pages` / `isFetching` / `reloadPage` — for debugging and retry UI

---

<a name="한국어-korean"></a>
## 한국어 (Korean)

### 주요 기능

- **🧠 스마트 메모리 관리**: 설정된 "윈도우" 크기만큼의 페이지만 메모리에 유지합니다. 대용량 데이터도 브라우저 부하 없이 처리할 수 있습니다.
- **🔄 양방향 동기화**: 스크롤하면 페이지네이션이 업데이트되고, 페이지네이션을 클릭하면 스크롤 위치가 이동합니다.
- **⚡ 올인원 모드 (All-in-One)**: `itemHeight`만 제공하면 스크롤 감지, 여백 계산, 무한 스크롤 트리거를 자동으로 처리합니다.
- **🚀 성능 최적화**: 상태 업데이트 배치 처리 및 효율적인 리렌더링 전략이 적용되었습니다.
- **🧩 헤드리스 & 유연성**: `react-window`, `react-virtual` 또는 일반 CSS 스크롤과 완벽하게 호환됩니다.
- **🛒 아마존 스타일 페이지네이션**: "1 ... 4 5 6 ... 100" 형태의 페이지네이션 로직을 내장하고 있습니다.
- **📦 VirtualPaper 컴포넌트**: `@uiwwsw/infinite-paper/virtual` 네임드 익스포트로 제공되는 즉시 사용 가능한 가상화 리스트 컴포넌트. `@tanstack/react-virtual` 기반으로 가변 높이 지원, 정확한 마지막 페이지 처리, 제한된 캐시, 내장 페이지네이션 컨트롤을 제공합니다.

### 설치 방법

```bash
npm install @uiwwsw/infinite-paper
# 또는
yarn add @uiwwsw/infinite-paper
# 또는
pnpm add @uiwwsw/infinite-paper
```

### 사용 예시 (권장: 올인원 모드)

항목의 높이(`itemHeight`)만 알면 가장 쉽게 사용할 수 있습니다.

```tsx
import useInfinitePaper, { Pagination } from "@uiwwsw/infinite-paper";

function App() {
  const { 
    items, 
    paginationItems, 
    setPage, 
    containerRef, 
    topSpacerHeight, 
    bottomSpacerHeight 
  } = useInfinitePaper({
    pageSize: 20,
    totalPages: 100,
    itemHeight: 50, // 이 값을 넣으면 자동 스크롤 및 여백 계산이 켜집니다
    fetchPage: async (page) => {
      const res = await fetch(`/api/items?page=${page}`);
      return res.json();
    }
  });

  return (
    <div>
      {/* 스크롤 컨테이너 */}
      <div 
        ref={containerRef} 
        style={{ height: 500, overflow: 'auto', overflowAnchor: 'none' }}
      >
        {/* 상단 여백 (스크롤 위치 유지용) */}
        <div style={{ height: topSpacerHeight }} />
        
        {items.map(item => (
           <div key={item.globalIndex} style={{ height: 50 }}>
             {item.item}
           </div>
        ))}
        
        {/* 하단 여백 (전체 스크롤 길이 유지용) */}
        <div style={{ height: bottomSpacerHeight }} />
      </div>

      {/* 페이지네이션 컨트롤 */}
      <Pagination 
        items={paginationItems} 
        onPageChange={setPage} 
      />
    </div>
  );
}
```

### VirtualPaper (즉시 사용 가능한 가상화 리스트)

`@uiwwsw/infinite-paper/virtual`에서 익스포트되는 바로 사용 가능한 가상화 리스트 컴포넌트입니다. 가변 높이 아이템, 알려진 총 개수로 비동기 로딩, 정확한 마지막 페이지 처리, 제한된 캐시, 페이지네이션 컨트롤을 기본 제공합니다.

```tsx
import { VirtualPaper } from "@uiwwsw/infinite-paper/virtual";

const totalItems = 10_001;
const pageSize = 20;

async function fetchPage(page: number) {
  const start = (page - 1) * pageSize;
  return Array.from(
    { length: Math.min(pageSize, totalItems - start) },
    (_, index) => start + index + 1
  );
}

export default function App() {
  return (
    <VirtualPaper
      totalItems={totalItems}
      pageSize={pageSize}
      fetchPage={fetchPage}
      estimateSize={() => 80}
      renderItem={(item) => (
        <div style={{ height: item % 2 ? 56 : 104 }}>Item {item}</div>
      )}
      style={{ height: "70vh" }}
      renderControls={({ jump }) => (
        <button type="button" onClick={() => jump(80)}>Jump to page 80</button>
      )}
    />
  );
}
```

**`VirtualPaper` 주요 Props:**
| Prop | 타입 | 설명 |
|------|------|------|
| `totalItems` | `number` | 전체 아이템 수 (사전 알려진 값) |
| `pageSize` | `number` | 페이지당 아이템 수 |
| `fetchPage` | `(page: number) => Promise<T[]>` | 비동기 페이지 로더 |
| `estimateSize` | `(index: number) => number` | 가상화를 위한 가변 높이 추정 함수 |
| `renderItem` | `(item: T, index: number) => React.ReactNode` | 행 렌더러 |
| `initialPage` | `number` (선택) | 시작 페이지 (기본값: 1) |
| `windowSize` | `number` (선택) | 메모리에 유지할 페이지 수 (기본값: 10) |
| `style` | `React.CSSProperties` (선택) | 컨테이너 스타일 (높이 필수) |
| `renderControls` | `({ currentPage, jump, cacheSize }) => React.ReactNode` (선택) | 기본 페이지네이션 아래 보조 조작 UI |

**동작 방식:**
- `@tanstack/react-virtual` 기반의 연속 리스트, 가변 높이 지원
- `totalItems` 알려진 상태로 비동기 로딩, 정확한 마지막 페이지 처리 (나머지 아이템 대응)
- 제한된 캐시: `windowSize` 페이지만 메모리에 유지
- 번호 페이지네이션 기본 제공 및 `renderControls`로 보조 버튼 추가
- Storybook 데모 포함 (`npm run storybook`으로 실행)

### 헤드리스 훅 (`useInfinitePaper`)

완전한 제어가 필요하면 헤드리스 훅을 직접 사용하세요. 위 [올인원 모드](#사용-예시-권장-올인원-모드) 예시를 참조하세요. 훅이 반환하는 값:

- `items` — `globalIndex`, `isPlaceholder` 등을 포함한 평탄화된 윈도우 아이템
- `paginationItems` — 아마존 스타일 페이지네이션 배열
- `setPage(page)` — 페이지 이동 (`itemHeight` 제공 시 자동 스크롤)
- `containerRef` / `sentinelRef` — 스크롤 컨테이너와 하단 센티널에 연결
- `topSpacerHeight` / `bottomSpacerHeight` — `itemHeight` 사용 시 스페이서 div용
- `handleVisibleRange(start, stop, type)` — 가상화 라이브러리의 `onRangeChange`에서 호출
- `pages` / `isFetching` / `reloadPage` — 디버깅 및 재시도 UI용

## License

MIT © [uiwwsw](https://github.com/uiwwsw)