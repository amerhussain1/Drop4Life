export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/** Cross-platform elevation that follows the active theme's shadow colour. */
export function elevation(shadowColor: string, level: 1 | 2 | 3 = 1) {
  const config = {
    1: { offset: 3, opacity: 0.10, size: 8, android: 3 },
    2: { offset: 6, opacity: 0.14, size: 16, android: 6 },
    3: { offset: 10, opacity: 0.20, size: 24, android: 10 },
  }[level];

  return {
    shadowColor,
    shadowOffset: { width: 0, height: config.offset },
    shadowOpacity: config.opacity,
    shadowRadius: config.size,
    elevation: config.android,
  } as const;
}
