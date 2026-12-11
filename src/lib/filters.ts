import type { Filters } from "../types";

export const ALL_PAYMENT_TYPES = 7;
export const MAX_MILES_DISTANCE = 500;

export const DEFAULT_FILTERS: Filters = {
  fareAmount: 0,
  milesDistance: [0, MAX_MILES_DISTANCE],
  paymentType: ALL_PAYMENT_TYPES,
  passengerNumber: 0,
  hideNegativeFare: false,
  pickupFrom: "",
  pickupTo: "",
};

export function buildWhere(filters: Filters): string {
  const [min, max] = filters.milesDistance;
  const fareAmount =
    filters.fareAmount > 0 ? `fare_cents >= ${filters.fareAmount * 100}` : "";
  const hideNegativeFareAmount = filters.hideNegativeFare
    ? "fare_cents >= 0"
    : "";
  const milesDistanceConditionMin =
    min > 0 ? `distance_cent >= ${min * 100}` : "";
  const milesDistanceConditionMax =
    max < MAX_MILES_DISTANCE ? `distance_cent <= ${max * 100}` : "";

  const paymentTypeCondition =
    filters.paymentType === ALL_PAYMENT_TYPES
      ? ""
      : `payment_type = ${filters.paymentType}`;
  const amountPassengerCondition =
    filters.passengerNumber > 0
      ? `passengers >= ${filters.passengerNumber}`
      : "";
  const pickupFromCondition =
    filters.pickupFrom !== ""
      ? `pickup >= TIMESTAMP '${filters.pickupFrom}'`
      : "";
  const pickupToCondition =
    filters.pickupTo !== ""
      ? `pickup < TIMESTAMP '${filters.pickupTo}' + INTERVAL 1 DAY`
      : "";

  const cond: string[] = [
    milesDistanceConditionMin,
    milesDistanceConditionMax,
    fareAmount,
    paymentTypeCondition,
    amountPassengerCondition,
    hideNegativeFareAmount,
    pickupFromCondition,
    pickupToCondition,
  ];
  const condFiltered = cond.filter((cond) => cond !== "");
  return condFiltered.length ? `WHERE ${condFiltered.join(" AND ")}` : "";
}

export function countActiveFilters(filters: Filters): number {
  let counter = 0;
  if (filters.fareAmount !== DEFAULT_FILTERS.fareAmount) counter++;
  if (
    JSON.stringify(filters.milesDistance) !==
    JSON.stringify(DEFAULT_FILTERS.milesDistance)
  )
    counter++;
  if (filters.passengerNumber !== DEFAULT_FILTERS.passengerNumber) counter++;
  if (filters.paymentType !== DEFAULT_FILTERS.paymentType) counter++;
  if (filters.hideNegativeFare !== DEFAULT_FILTERS.hideNegativeFare) counter++;
  if (
    filters.pickupFrom !== DEFAULT_FILTERS.pickupFrom ||
    filters.pickupTo !== DEFAULT_FILTERS.pickupTo
  )
    counter++;
  return counter;
}
