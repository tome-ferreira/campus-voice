import Skeleton from '@mui/material/Skeleton';
import Stack, { type StackProps } from '@mui/material/Stack';

export type CampusVoiceProfileHeaderSkeletonProps = Omit<StackProps, 'children'>;

/** Placeholder do `CampusVoiceProfileHeader` enquanto o utilizador carrega. */
export function CampusVoiceProfileHeaderSkeleton({ sx, ...rest }: CampusVoiceProfileHeaderSkeletonProps) {
  return (
    <Stack
      spacing={1.5}
      aria-busy="true"
      aria-label="A carregar perfil"
      sx={[{ alignItems: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      <Skeleton variant="circular" width={88} height={88} />
      <Skeleton variant="text" width={160} sx={{ fontSize: '1.25rem' }} />
      <Skeleton variant="text" width={200} />
    </Stack>
  );
}
