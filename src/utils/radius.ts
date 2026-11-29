/** Progressive discovery radii used by recipient search, in kilometres. */
export const RADIUS_SEQUENCE_KM = [5, 10, 15, 20, 30, 40, 50] as const;

export const MAX_RADIUS_KM = 50;
export const MIN_RESULTS_BEFORE_EXPAND = 3;

export const FIRST_RADIUS_KM = RADIUS_SEQUENCE_KM[0];

export function clampRadius(radiusKm: number, maximum = MAX_RADIUS_KM): number {
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
    return FIRST_RADIUS_KM;
  }
  return Math.min(Math.round(radiusKm), maximum);
}

/** Returns the next configured radius, or null once the maximum is reached. */
export function nextRadius(radiusKm: number): number | null {
  const index = RADIUS_SEQUENCE_KM.indexOf(
    clampRadius(radiusKm) as (typeof RADIUS_SEQUENCE_KM)[number],
  );
  if (index < 0 || index === RADIUS_SEQUENCE_KM.length - 1) {
    return null;
  }
  return RADIUS_SEQUENCE_KM[index + 1];
}

/** True only when the current radius has too few results and can still grow. */
export function shouldExpandSearch(
  resultCount: number,
  radiusKm: number,
  minimumResults = MIN_RESULTS_BEFORE_EXPAND,
): boolean {
  return resultCount < minimumResults && nextRadius(radiusKm) !== null;
}
