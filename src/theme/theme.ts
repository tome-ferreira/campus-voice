'use client';

import NextLink from 'next/link';
import { alpha, createTheme } from '@mui/material/styles';
import { tokens } from './tokens';

const { primary, ink, neutral } = tokens;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: primary[500], light: primary[300], dark: primary[700], contrastText: ink[700] },
    secondary: { main: ink[700], light: ink[500], dark: ink[900], contrastText: neutral[0] },
    background: { default: neutral[50], paper: neutral[0] },
    text: { primary: ink[700], secondary: ink[400], disabled: neutral[400] },
    divider: neutral[200],
    success: { main: tokens.success },
    error: { main: tokens.error },
    info: { main: tokens.info },
    warning: { main: tokens.warning },
    ink,
    neutral,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'var(--font-source-sans), "Source Sans 3", "Helvetica Neue", Arial, sans-serif',
    fontWeightRegular: 400,
    fontWeightMedium: 600,
    fontWeightBold: 700,
    h1: { fontSize: '2rem', fontWeight: 700, lineHeight: 1.2 },
    h2: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.25 },
    h3: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.3 },
    h4: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.35 },
    h5: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.4 },
    h6: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.4 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    body1: { fontWeight: 400, lineHeight: 1.5 },
    body2: { fontWeight: 400, lineHeight: 1.5 },
    button: { fontWeight: 600, textTransform: 'none', fontSize: '1rem' },
  },
  components: {
    // Botões, cards, bottom nav, etc. com `href` navegam no cliente via next/link
    MuiButtonBase: {
      defaultProps: { LinkComponent: NextLink },
    },
    MuiLink: {
      defaultProps: { color: 'secondary', underline: 'always' },
      styleOverrides: {
        root: {
          fontWeight: 600,
          textDecorationColor: primary[500],
          textDecorationThickness: 2,
          textUnderlineOffset: 3,
          '&:hover': { textDecorationColor: ink[700] },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 12,
          minHeight: 44,
          paddingInline: 20,
          variants: [
            { props: { size: 'large' }, style: { minHeight: 52 } },
            {
              props: { variant: 'outlined' },
              style: { borderWidth: 1.5, '&:hover': { borderWidth: 1.5 } },
            },
            {
              props: { variant: 'contained', color: 'primary' },
              style: { '&:hover': { backgroundColor: primary[400] } },
            },
            {
              props: { variant: 'outlined', color: 'secondary' },
              style: {
                borderColor: ink[200],
                '&:hover': { borderColor: ink[700], backgroundColor: ink[50] },
              },
            },
          ],
        },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: 44, minHeight: 44 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${neutral[200]}`,
          backgroundColor: neutral[0],
          boxShadow: `0 1px 2px ${alpha(ink[900], 0.04)}`,
        },
      },
    },
    MuiTextField: {
      defaultProps: { color: 'secondary', fullWidth: true },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: neutral[0],
          '& .MuiOutlinedInput-notchedOutline': { borderColor: neutral[200] },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: ink[200] },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: ink[700], borderWidth: 2 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: tokens.error },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { '&.Mui-focused': { color: ink[700] } } },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { marginInline: 4 } },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          height: 64,
          backgroundColor: neutral[0],
          borderTop: `1px solid ${neutral[200]}`,
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: ink[400],
          minWidth: 64,
          '&.Mui-selected': { color: ink[700] },
          '& .MuiBottomNavigationAction-label.Mui-selected': { fontSize: '0.8125rem', fontWeight: 600 },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 8, borderRadius: 4, backgroundColor: neutral[100] },
        bar: { borderRadius: 4 },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
    MuiSkeleton: {
      styleOverrides: { root: { backgroundColor: neutral[100] } },
    },
  },
});
