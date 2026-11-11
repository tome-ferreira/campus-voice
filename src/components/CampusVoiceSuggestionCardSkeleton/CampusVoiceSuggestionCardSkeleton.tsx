import Box from '@mui/material/Box';
import Card, { type CardProps } from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';

export type CampusVoiceSuggestionCardSkeletonProps = CardProps;

/** Placeholder de carregamento com a forma do `CampusVoiceSuggestionCard`. */
export function CampusVoiceSuggestionCardSkeleton({ sx, ...rest }: CampusVoiceSuggestionCardSkeletonProps) {
  return (
    <Card aria-hidden sx={[{ display: 'flex', gap: 1.5, p: 2 }, ...(Array.isArray(sx) ? sx : [sx])]} {...rest}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, width: 44 }}>
        <Skeleton variant="circular" width={32} height={32} />
        <Skeleton variant="text" width={20} />
        <Skeleton variant="circular" width={32} height={32} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Skeleton variant="circular" width={24} height={24} />
          <Skeleton variant="text" width="40%" />
        </Box>
        <Skeleton variant="text" width="70%" sx={{ fontSize: '1.25rem' }} />
        <Skeleton variant="text" />
        <Skeleton variant="text" />
        <Skeleton variant="text" width="60%" />
      </Box>
    </Card>
  );
}
