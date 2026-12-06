// Teal Professional palette from the product spec.
export const colors = {
  primary: '#0F766E',
  primaryDark: '#134E4A',
  background: '#F0FDFA',
  light: '#CCFBF1',
  accent: '#F59E0B',
  white: '#FFFFFF',
  text: '#0F1F1D',
  textMuted: '#5B6B69',
  border: '#D7ECE9',
  danger: '#DC2626',
  success: '#16A34A',
  warning: '#D97706',
  overlay: 'rgba(15,31,29,0.5)',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const typography = {
  h1: { fontSize: 26, fontWeight: '700', color: colors.text },
  h2: { fontSize: 20, fontWeight: '700', color: colors.text },
  h3: { fontSize: 17, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, fontWeight: '400', color: colors.text },
  bodyMuted: { fontSize: 14, fontWeight: '400', color: colors.textMuted },
  caption: { fontSize: 12, fontWeight: '500', color: colors.textMuted },
  button: { fontSize: 15, fontWeight: '700', color: colors.white },
};
export const shadow = {
  shadowColor: '#0F1F1D', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3,
};
