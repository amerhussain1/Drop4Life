/** Progressive discovery radii used by recipient search, in kilometres. */
export const RADIUS_SEQUENCE_KM = [5, 10, 15, 20, 30, 40, 50] as const;

export const MAX_RADIUS_KM = 50;
export const MIN_RESULTS_BEFORE_EXPAND = 3;

export const FIRST_RADIUS_KM = RADIUS_SEQUENCE_KM[0];

export function clampRadius(radiusKm: number, maximum = MAX_RADIUS_KM): number {
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
    return FIRST_RADIUS_KM;
  }
  return Math.max(1, Math.min(Math.round(radiusKm), maximum));
}

/** Returns the next configured radius, or null once the maximum is reached. */
export function nextRadius(radiusKm: number): number | null {
  // Works for any starting radius (e.g. an .env value of 7 km), not only
  // values that are already in the sequence.
  const current = clampRadius(radiusKm);
  return RADIUS_SEQUENCE_KM.find(value => value > current) ?? null;
}

/** True only when the current radius has too few results and can still grow. */
export function shouldExpandSearch(
  resultCount: number,
  radiusKm: number,
  minimumResults = MIN_RESULTS_BEFORE_EXPAND,
): boolean {
  return resultCount < minimumResults && nextRadius(radiusKm) !== null;
}
