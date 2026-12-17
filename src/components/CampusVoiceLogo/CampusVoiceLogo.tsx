import Image from 'next/image';
import Box, { type BoxProps } from '@mui/material/Box';

export type CampusVoiceLogoProps = Omit<BoxProps, 'children'> & {
  /** Lado do quadrado em px. */
  size?: number;
};

/** Logo do CampusVoice: símbolo `public/icon.svg`*/
export function CampusVoiceLogo({ size = 72, sx, ...rest }: CampusVoiceLogoProps) {
  return (
    <Box
      sx={[
        { width: size, height: size, flexShrink: 0 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Image
        src="/icon.svg"
        alt="CampusVoice"
        width={size}
        height={size}
        loading="eager"
        unoptimized
      />
    </Box>
  );
}
