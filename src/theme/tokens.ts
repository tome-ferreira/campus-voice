export const tokens = {
  primary: { 50: '#FFF8E1', 100: '#FFEDB3', 200: '#FFE07A', 300: '#FBCB3D', 400: '#F7BE1A', 500: '#F2B000', 600: '#D29700', 700: '#A87700', 800: '#7A5600', 900: '#4D3600' },
  ink: { 50: '#EEF1F5', 100: '#D3DAE3', 200: '#A9B5C4', 300: '#7D8DA2', 400: '#56677D', 500: '#3D4D61', 600: '#2E3B4C', 700: '#1F2A37', 800: '#151D27', 900: '#0C1118' },
  neutral: { 0: '#FFFFFF', 50: '#FAF8F3', 100: '#F1EEE6', 200: '#DEDAD0', 300: '#C2BDB2', 400: '#9A958B', 500: '#77736A', 600: '#57534C', 700: '#3B3833', 800: '#24221F' },
  success: '#2E8540',
  error: '#C62828',
  info: '#1E6FB8',
  warning: '#E07A00',
} as const;

export type InkScale = typeof tokens.ink;
export type NeutralScale = typeof tokens.neutral;
