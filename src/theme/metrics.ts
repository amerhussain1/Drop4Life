export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

/** Cross-platform elevation that follows the active theme's shadow colour. */
export function elevation(shadowColor: string, level: 1 | 2 | 3 = 1) {
  const config = {
    1: { offset: 4, opacity: 0.12, size: 12, android: 3 },
    2: { offset: 8, opacity: 0.18, size: 20, android: 6 },
    3: { offset: 14, opacity: 0.24, size: 30, android: 10 },
  }[level];

  return {
    shadowColor,
    shadowOffset: { width: 0, height: config.offset },
    shadowOpacity: config.opacity,
    shadowRadius: config.size,
    elevation: config.android,
  } as const;
}
