import { type Filters } from "../types";
import { ALL_PAYMENT_TYPES, MAX_MILES_DISTANCE } from "../lib/filters";
import { Slider } from "antd";

export function FiltersPanel({
  filters,
  setFilters,
  downloadProgress,
  isFullFileReady,
}: {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  downloadProgress: number | null;
  isFullFileReady: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 text-left">
      {!isFullFileReady && (
        <div className="border bg-amber-200/10 border-amber-400/20 rounded-lg p-2 text-xs text-amber-200 flex flex-col gap-2">
          <p className="text-sm font-bold">Filters unlock in a moment</p>
          <p>Showing the first rows while the full dataset downloads.</p>
          <div
            role="progressbar"
            aria-valuenow={downloadProgress ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Dataset download"
            className="h-2 bg-slate-700 rounded-full overflow-hidden"
          >
            <div
              style={{ width: `${downloadProgress ?? 0}%` }}
              className={
                "bg-sky-500 rounded-full h-full transition-[width] duration-300"
              }
            ></div>
          </div>
        </div>
      )}
      <div
        style={{
          opacity: isFullFileReady ? "100%" : "50%",
          cursor: isFullFileReady ? undefined : "not-allowed",
        }}
        className="flex flex-col gap-6 text-left "
      >
        <div className="flex items-center gap-2">
          <input
            disabled={!isFullFileReady}
            id="hide-negative-amounts"
            type="checkbox"
            checked={filters.hideNegativeFare}
            className={`${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                hideNegativeFare: e.target.checked,
              }))
            }
          ></input>
          <label
            className={`${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            htmlFor="hide-negative-amounts"
          >
            Hide negative fares
          </label>
        </div>
        <fieldset>
          <legend className="text-sm text-slate-300 mb-2">Pickup date</legend>
          <div className="grid grid-cols-2 gap-2">
            <label className={`flex flex-col gap-1 text-xs text-slate-400 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}>
              From
              <input
                className={`w-full min-w-0 text-sm bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
                type="date"
                min="2026-01-01"
                max={filters.pickupTo === "" ? "2026-01-31" : filters.pickupTo}
                value={filters.pickupFrom}
                disabled={!isFullFileReady}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    pickupFrom: e.target.value,
                  }))
                }
              />
            </label>
            <label className={`flex flex-col gap-1 text-xs text-slate-400 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}>
              To
              <input
                className={`w-full min-w-0 text-sm bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
                type="date"
                min={
                  filters.pickupFrom === "" ? "2026-01-01" : filters.pickupFrom
                }
                max="2026-01-31"
                value={filters.pickupTo}
                disabled={!isFullFileReady}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    pickupTo: e.target.value,
                  }))
                }
              />
            </label>
          </div>
        </fieldset>
        <div className="flex flex-col gap-2">
          <label
            className={`text-sm text-slate-300 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            htmlFor="payment-range"
          >
            Min. fare: ${filters.fareAmount}
          </label>
          <input
            disabled={!isFullFileReady}
            type="range"
            id="payment-range"
            min="0"
            max="1000"
            step="1"
            value={filters.fareAmount}
            className={`w-full ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                fareAmount: Number(e.target.value),
              }))
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            className={`text-sm text-slate-300 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            htmlFor="type-payment"
          >
            Payment type
          </label>
          <select
            disabled={!isFullFileReady}
            id="type-payment"
            value={filters.paymentType}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                paymentType: Number(e.target.value),
              }))
            }
            className={`bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
          >
            <option value={ALL_PAYMENT_TYPES}>No Filter</option>
            <option value="0">Flex Fare trip</option>
            <option value="1">Credit card</option>
            <option value="2">Cash</option>
            <option value="3">No charge</option>
            <option value="4">Dispute</option>
            <option value="5">Unknown</option>
            <option value="6">Voided trip</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label
            className={`text-sm text-slate-300 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            htmlFor="number-passengers"
          >
            Min. passengers:{" "}
            {filters.passengerNumber === 0 ? "Any" : filters.passengerNumber}
          </label>
          <input
            disabled={!isFullFileReady}
            type="range"
            id="number-passengers"
            min="0"
            max="9"
            step="1"
            value={filters.passengerNumber}
            className={`w-full ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                passengerNumber: Number(e.target.value),
              }))
            }
          ></input>
        </div>

        <div className="flex flex-col gap-2">
          <label
            className={`text-sm text-slate-300 ${!isFullFileReady ? "cursor-not-allowed" : ""}`}
            htmlFor="miles-range"
          >
            Distance: {filters.milesDistance[0]} -{" "}
            {filters.milesDistance[1] === MAX_MILES_DISTANCE
              ? `${filters.milesDistance[1]}+`
              : filters.milesDistance[1]}{" "}
            mi
          </label>
          <Slider
            disabled={!isFullFileReady}
            range
            id="miles-range"
            value={filters.milesDistance}
            onChange={(value) =>
              setFilters((prev) => ({ ...prev, milesDistance: value }))
            }
            max={MAX_MILES_DISTANCE}
            ariaLabelForHandle={["Minimum distance", "Maximum distance"]}
          />
        </div>
      </div>
    </div>
  );
}
