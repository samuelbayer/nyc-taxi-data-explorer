import { formatIntegerCompact } from "../lib/format";
import { PARQUET_SIZE } from "../lib/parquetSize";
import type { Phase, Timings } from "../types";

type PerfPanelProps = {
  totalCount: number;
  queryMs: number | null;
  phase: Phase;
  isFullFileReady: boolean;
  downloadedBytes: number;
  visibleCount: number;
  timings: Timings;
};

export function PerfPanel({
  queryMs,
  downloadedBytes,
  totalCount,
  isFullFileReady,
  phase,
  visibleCount,
  timings,
}: PerfPanelProps) {
  const statesOfDownload = [
    "Starting engine",
    "Range reads",
    "Downloading",
    "In memory",
  ];
  let textforPhases;
  switch (phase) {
    case "engine":
      textforPhases = statesOfDownload[0];
      break;
    case "query":
      textforPhases = statesOfDownload[1];
      break;
    case "ready":
      textforPhases = statesOfDownload[2];
      break;
  }

  function calculateDownloadState() {
    if (isFullFileReady) {
      return `${(PARQUET_SIZE / 1_000_000).toFixed(1)} MB`;
    } else if (phase === "engine") {
      return "—";
    } else if (phase === "query") {
      return `~0.5 / ${(PARQUET_SIZE / 1_000_000).toFixed(1)} MB`;
    } else {
      return `${(downloadedBytes / 1_000_000).toFixed(1)} / ${(PARQUET_SIZE / 1_000_000).toFixed(1)} MB`;
    }
  }

  const phases = [
    { label: "Engine ready", ms: timings.engineReady },
    { label: "First rows", ms: timings.firstRows },
    { label: "Full file in memory", ms: timings.fullFile },
  ];

  const percentageOverTotal = (part: number | null, total: number | null) =>
    total === null || part === null ? 0 : (part / total) * 100;
  const determineWhichTimingUse = () => {
    if (timings.fullFile !== null) {
      return timings.fullFile;
    } else if (timings.firstRows !== null) {
      return timings.firstRows;
    } else {
      return timings.engineReady;
    }
  };
  const timingToUse = determineWhichTimingUse();

  return (
    <div className="mt-6 text-sm border rounded-2xl border-slate-700 bg-slate-900 pt-4 p-4 ">
      <h2 className="tracking-wide font-bold">Performance</h2>
      <div className="flex flex-col gap-2 justify-center mt-2">
        <ul className="">
          <li className="tabular-nums flex justify-between items-center border-t border-slate-700 py-2">
            <span className="text-slate-400">Last query</span>
            <span className="font-bold">
              {" "}
              {queryMs === null ? "..." : `${queryMs.toFixed(0)} ms`}
            </span>
          </li>
          <li className="tabular-nums flex justify-between border-t border-slate-700 py-2">
            <span className="text-slate-400">Rendered rows</span>
            <span className="font-bold">
              {visibleCount} / {formatIntegerCompact(totalCount)}
            </span>
          </li>
          <li className="tabular-nums flex justify-between border-t border-slate-700 py-2">
            <span className="text-slate-400">Downloaded</span>
            <span className="font-bold">{calculateDownloadState()}</span>
          </li>
          <li className="tabular-nums flex justify-between items-center border-t border-slate-700 py-2">
            <span className="text-slate-400">Phase</span>
            <span
              className={`text-xs font-medium rounded-full py-0.5 px-2 ${isFullFileReady ? "bg-green-500/15 text-green-300" : "bg-yellow-500/15 text-yellow-300"}`}
            >
              {!isFullFileReady ? textforPhases : statesOfDownload[3]}
            </span>
          </li>
        </ul>
      </div>
      <details>
        <summary className="my-2 border border-slate-700 py-1 px-2 text-center rounded-full hover:bg-slate-800 cursor-pointer">
          How it loads
        </summary>
        <p className="text-xs text-slate-300 my-2">
          Reads only the bytes it needs (~0.5 MB) with HTTP range requests, then
          downloads the rest in the background.
        </p>
        <div className="flex flex-col gap-2">
          {phases.map(({ label, ms }) => {
            return (
              <div key={label}>
                <p className="text-slate-400">{label}</p>
                <div className="flex justify-center items-center gap-2">
                  <p className="whitespace-nowrap">
                    {ms === null ? "—" : `${(ms / 1000).toFixed(1)} s`}{" "}
                  </p>
                  <div
                    aria-hidden="true"
                    className="h-2 w-full bg-slate-700 rounded-full overflow-hidden"
                  >
                    <div
                      style={{
                        width: `${percentageOverTotal(ms, timingToUse)}%`,
                      }}
                      className={
                        "bg-sky-500 rounded-full h-full transition-[width] duration-300"
                      }
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </details>
    </div>
  );
}
