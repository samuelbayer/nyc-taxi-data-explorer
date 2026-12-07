import { formatInteger } from "../lib/format";
import { PARQUET_SIZE } from "../lib/parquetSize";
import type { Phase } from "../types";

type PerfPanelProps = {
  totalCount: number;
  queryMs: number | null;
  phase: Phase;
  isFullFileReady: boolean;
  downloadedBytes: number
  visibleCount: number
}


export function PerfPanel({ queryMs, downloadedBytes, totalCount, isFullFileReady, phase, visibleCount }: PerfPanelProps) {
  const statesOfDownload = ["Starting engine", "Range reads", "Downloading", "In memory"]
  let textforPhases
  switch (phase) {
    case "engine":
      textforPhases = statesOfDownload[0]
      break;
    case "query":
      textforPhases = statesOfDownload[1]
      break;
    case "ready":
      textforPhases = statesOfDownload[2]
      break;
  }

  const stage = isFullFileReady ? (PARQUET_SIZE / 1_000_000).toFixed(1) : phase !== 'query' ? `${(downloadedBytes / 1_000_000).toFixed(1)} / ` : `~0.5 / ${(PARQUET_SIZE / 1_000_000).toFixed(1)}`

  return (
    <div>
      <h3 className='uppercase'>Performance</h3>
      <div className="flex flex-col gap-2 justify-center items-start mt-2">
        <ul className="space-y-3">
          <li>Last query: {queryMs === null ? "..." : `${queryMs}ms`}</li>
          <li>DOM rows: {visibleCount} / {formatInteger(totalCount)}</li>
          <li>Downloaded: {isFullFileReady ? (PARQUET_SIZE / 1_000_000).toFixed(1) : phase !== 'query' ? (downloadedBytes / 1_000_000).toFixed(1) : '~0.5'} / {(PARQUET_SIZE / 1_000_000).toFixed(1)}MB</li>
          <li>Phase: {!isFullFileReady ? textforPhases : statesOfDownload[3]}</li>
        </ul>
      </div>
    </div>
  )
}