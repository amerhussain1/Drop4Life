export const typography = {
  h1: { fontSize: 32, fontWeight: '800' as const, lineHeight: 38, letterSpacing: -0.6 },
  h2: { fontSize: 25, fontWeight: '700' as const, lineHeight: 31, letterSpacing: -0.4 },
  h3: { fontSize: 19, fontWeight: '700' as const, lineHeight: 25, letterSpacing: -0.2 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '500' as const, lineHeight: 19 },
  small: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  eyebrow: { fontSize: 11, fontWeight: '700' as const, lineHeight: 14, letterSpacing: 1.1 },
  button: { fontSize: 15, fontWeight: '700' as const, lineHeight: 20, letterSpacing: 0.1 },
} as const;

export type Typography = typeof typography;
