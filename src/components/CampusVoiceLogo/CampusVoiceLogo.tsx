import Box, { type BoxProps } from '@mui/material/Box';

export type CampusVoiceLogoProps = Omit<BoxProps, 'children'> & {
  /** Lado do quadrado em px. */
  size?: number;
};

/**
 * Placeholder do logo: quadrado amarelo com "CV".
 * TODO: substituir pelo logo definitivo (ex.: `<Image src="/logo.svg" />`) quando existir.
 */
export function CampusVoiceLogo({ size = 72, sx, ...rest }: CampusVoiceLogoProps) {
  return (
    <Box
      role="img"
      aria-label="CampusVoice"
      sx={[
        {
          width: size,
          height: size,
          borderRadius: `${Math.round(size * 0.28)}px`,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 700,
          fontSize: size * 0.4,
          letterSpacing: '-0.02em',
          userSelect: 'none',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      CV
    </Box>
  );
}
