import { formatIntegerCompact } from "../lib/format";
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

  function calculateDownloadState() {
    if (isFullFileReady) {
      return `${(PARQUET_SIZE / 1_000_000).toFixed(1)} MB`
    } else if (phase === 'engine') {
      return '—'
    } else if (phase === 'query') {
      return `~0.5 / ${(PARQUET_SIZE / 1_000_000).toFixed(1)} MB`
    } else {
      return `${(downloadedBytes / 1_000_000).toFixed(1)} / ${(PARQUET_SIZE / 1_000_000).toFixed(1)} MB`
    }
  }

  return (
    <div className='mt-6 text-sm border rounded-2xl border-slate-700 bg-slate-900 pt-4 p-4 '>
      <h2 className='tracking-wide font-bold'>Performance</h2>
      <div className="flex flex-col gap-2 justify-center mt-2">
        <ul className="">
          <li className="tabular-nums flex justify-between items-center border-t border-slate-700 py-2">
            <span className="text-slate-400">Last query</span>
            <span className='font-bold'> {queryMs === null ? "..." : `${queryMs.toFixed(0)} ms`}</span></li>
          <li className="tabular-nums flex justify-between border-t border-slate-700 py-2">
            <span className="text-slate-400">Rendered rows</span>
            <span className='font-bold'>{visibleCount} / {formatIntegerCompact(totalCount)}</span>
          </li>
          <li className="tabular-nums flex justify-between border-t border-slate-700 py-2">
            <span className="text-slate-400">Downloaded</span>
            <span className='font-bold'>{calculateDownloadState()}</span>
          </li>
          <li className="tabular-nums flex justify-between items-center border-t border-slate-700 py-2">
            <span className="text-slate-400">Phase</span>
            <span className={`text-xs font-medium rounded-full py-0.5 px-2 ${isFullFileReady ? 'bg-green-500/15 text-green-300' : 'bg-yellow-500/15 text-yellow-300'}`}>
              {!isFullFileReady ? textforPhases : statesOfDownload[3]}
            </span>
          </li>
        </ul>
      </div>
    </div>
  )
}