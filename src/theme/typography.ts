export const typography = {
  h1: { fontSize: 34, fontWeight: '800' as const, lineHeight: 40, letterSpacing: -0.7 },
  h2: { fontSize: 27, fontWeight: '800' as const, lineHeight: 33, letterSpacing: -0.5 },
  h3: { fontSize: 19, fontWeight: '700' as const, lineHeight: 25, letterSpacing: -0.25 },
  body: { fontSize: 15.5, fontWeight: '400' as const, lineHeight: 22 },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const, lineHeight: 22 },
  caption: { fontSize: 13.5, fontWeight: '500' as const, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  eyebrow: { fontSize: 11, fontWeight: '800' as const, lineHeight: 14, letterSpacing: 1.4 },
  button: { fontSize: 15.5, fontWeight: '700' as const, lineHeight: 21, letterSpacing: 0.15 },
} as const;

export type Typography = typeof typography;
