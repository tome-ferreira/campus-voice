import type { InkScale, NeutralScale } from './tokens';

declare module '@mui/material/styles' {
  interface Palette {
    ink: InkScale;
    neutral: NeutralScale;
  }
  interface PaletteOptions {
    ink?: InkScale;
    neutral?: NeutralScale;
  }
}
