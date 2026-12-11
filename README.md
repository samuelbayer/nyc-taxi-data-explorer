# NYC Taxi Data Explorer

[![CI](https://github.com/samuelbayer/nyc-taxi-data-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/samuelbayer/nyc-taxi-data-explorer/actions/workflows/ci.yml)

A data explorer that shows 3.7 million NYC taxi trips from January 2026. All querying and filtering runs in the browser. No backend.
First rows in ~3.4 s on broadband and ~15 s on Fast 4G (down from ~37 s).

**[Live demo →](https://nyc-taxi-data-explorer.vercel.app/)**

## Example GIF

![Demo](docs/demo.gif)

## Why This Is Hard

Rendering 3.7M rows in a browser hits three limits at once: download size, the worker-page boundary, and DOM size.
- **Download size**: A JSON with 3.7M rows would be much heavier than the Parquet (~480 MB as JSON vs ~25 MB as Parquet) and the browser would have to download it and parse it entirely in memory before showing anything. Even the 25 MB Parquet is too much to wait for before showing anything, which is what led to hybrid loading.
- **Worker-page boundary**: The worker and the page don't share memory, so everything that the worker sends to the page is copied. In an early version sending the whole dataset took 17.2 s. Now it only sends the 500 rows that are going to be shown and the query takes 5-40 ms.
- **DOM size**: 3.7M elements in the page would block it. Virtualization (TanStack Virtual) fixes this by rendering only the visible rows.

## How It Works

- **Web worker + Comlink:** Allows the browser to execute the SQL queries (DuckDB) in another thread without freezing the interface. Comlink allows calling the worker as if they were normal async functions.
- **DuckDB-WASM:** An SQL engine that runs in the browser (WebAssembly). The filters become `WHERE` and each block of 500 rows a `LIMIT/OFFSET`, with a `COUNT(*)` with the same `WHERE` that gives the pagination the real total.
- **Parquet:** Columnar and compressed: DuckDB only reads the columns the SQL query asks. It's also split into row groups with the minimum and maximum of each column, and because the file is sorted by date, DuckDB can skip entire groups.
- **TanStack Virtual:** Renders only a few rows (20-30) even though there are 3.7M, in the DOM only those rows exist and a little margin while the scroll container keeps a scroll height for the 50k rows of the current page.
- **Hybrid Loading:** 
  - DuckDB opens the Parquet over HTTP range reads: the footer (~132 KB) plus only the row groups the first query needs (~520 KB in total).
  - Once the first rows are shown, a Web Worker downloads the full file in the background, registers it in DuckDB and swaps the `trips` view to the in-memory copy.
  - All queries go through `FROM trips`, so the switch is invisible to the UI.
- **Filters while downloading:** disabled, with a progress percentage, because a filter over range reads costs ~55 s (it reads whole columns over hundreds of requests).

## Key Decisions

- **Optimized Parquet:** Initially the Parquet file was 61 MB, so I reduced it to 25 MB: reduced from 20 columns to 7 key columns, amounts converted to cents, zstd compression and sorted by date.
- **500-row blocks:** The rows are queried in fixed blocks while you scroll, so it only fires a query when you cross into a new block, instead of one per row scrolled.
- **Hybrid loading:** range reads were fast on first visits (37 s → 15 s) but slower on repeat visits, so I combined them with a background full download.
- **Fixed row heights per breakpoint:** Measuring each row with `measureElement` was slow and left gaps when you scrolled fast. Every row has the same height per breakpoint (44 px on desktop, 360 px cards on mobile), so fixed sizes are faster and exact.
- **Pagination in 50k-row pages:** Chrome limits the height of an element to about 33.5 million pixels, so scrolling to the bottom only reached row 760,000 (33.5M px ÷ 44 px ≈ 760k) on desktop (93,000 on mobile). I used 50k rows because it would fit in mobile since it's less than 93k rows. With bigger pages the scroll bar loses precision since a small movement is hundreds of rows. I considered scaled scrolling but chose pagination because each pixel of the scrollbar would cover many rows, and it’s more complex and fragile. Pagination is widely known and easy to use.
- **Fixed-width page navigation:** I implemented the pagination with a fixed set of 7 slots and a Prev and Next button. That way it keeps the same width on every page, so you can click any number without the pagination moving under the cursor. If there are fewer than 7 pages, it shows all of them. Also the `...` never hides a single page: if there is only one page between it and the last or first page it will show the number. The logic is a pure function `getPageNumbers` with unit tests. On mobile only the Prev and Next buttons remain and the numbers are replaced with a `<select>` because 7 buttons don't usually fit on a 360px mobile screen.
- **Accessible virtual table:** I used `div`s with ARIA roles instead of `<table>` because virtualized rows use `position: absolute` and on mobile they are cards, which a native table doesn't allow. Since only ~30 rows exist in the DOM, a screen reader would announce 30 rows instead of 3.7M. To fix it, the table has `aria-rowcount` with the total number of rows and each row has `aria-rowindex` with its global position (the header is row 1).
- **Live performance panel:** A panel under the filters shows the last query time, the rows rendered in the DOM against the total, how much of the file has been downloaded, the current loading phase and a timeline of each phase (engine ready, first rows, full file in memory) measured with `performance.now()`. The ~0.5 MB for range reads is a measured value from the network log: those requests happen inside DuckDB's own worker, so the app can't count them live.
- **Date filter on a sorted file:** The Parquet file is sorted by pickup time, so each row group covers a narrow range of dates and its min/max are stored in the footer. DuckDB uses them to skip every row group outside the selected dates. The "To" date includes the whole day (`pickup < date + INTERVAL 1 DAY`).
 
## Things I Got Wrong

Mistakes I made along the way and how I fixed them: 
- **Client-side filtering:** At first the filters only ran in JavaScript over the 90 rows that were already loaded. That only hid rows on screen but didn't filter the 3.7M. The scroll also kept using the total without filtering. I moved filtering into `WHERE` from SQL with a filtered `COUNT(*)` .
- **One query per scrolled row:** The fetch window was recalculated from the visible rows, so every row you scrolled fired a new query. They would accumulate and when you stopped old responses kept overwriting newer ones. I fixed it by implementing blocks of 500 rows each and discarding stale responses that arrive after a newer request.

## Known Limitations

- **First-visit load time:** Filters need the full 25 MB Parquet, and everything needs the 7 MB DuckDB engine. ~15 s to the first rows and ~26 s until filters are available (Fast 4G, no cache). About 10 s of it is the DuckDB-WASM engine itself. Repeat visits: ~3–4 s (Fast 4G). Without throttling (home broadband): ~3.4 s to the first rows, ~2 s on repeat visits.
- **Deep pagination with filters:** With `LIMIT`/`OFFSET` DuckDB has to go through all of the previous rows that match the filter criteria. Without filters it takes around 45 ms at any depth, with a fare filter it takes about 21 ms near the top and around 250 ms to go to the last page.
- **Outliers in the data:** There are some distances up to 269,097 miles. I left them like that to show the original dataset.  

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · TanStack Virtual · Web Worker + Comlink · DuckDB-WASM · Vitest

## Running Locally

The dataset (`public/trips3.parquet`) is included in the repo.

```bash
pnpm install
pnpm dev     # start the dev server
pnpm test    # run the unit tests
```

## Data Source

[NYC TLC Trip Record Data](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page), yellow taxi trips, January 2026. Reduced to 7 columns, amounts stored as integer cents and sorted by pickup time.

## Roadmap

- **Keyset pagination:** Make deep pages with filters as fast as the first ones by replacing OFFSET.
- **Keyboard navigation:** Move between cells with arrow keys. Hard in a virtual table because the target row may not exist in the DOM yet.
- **Column sorting:** `ORDER BY` on 3.7M rows. Rows with equal values need a tie-breaker so that `OFFSET` blocks don't repeat or skip rows.
- **Aggregates chart:** A small chart computed with `GROUP BY` (trips per hour, average fare per day) that updates with the filters.
- **Date filter during download:** Because the file is sorted by date, this filter could work over range reads before the full file is downloaded. It needs measuring first.
