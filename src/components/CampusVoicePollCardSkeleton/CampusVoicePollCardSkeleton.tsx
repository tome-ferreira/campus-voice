import Box from '@mui/material/Box';
import Card, { type CardProps } from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';

export type CampusVoicePollCardSkeletonProps = CardProps;

/** Placeholder de carregamento com a forma do `CampusVoicePollCard`. */
export function CampusVoicePollCardSkeleton(props: CampusVoicePollCardSkeletonProps) {
  return (
    <Card aria-hidden {...props}>
      <Box sx={{ p: 2 }}>
        <Skeleton variant="text" width="75%" sx={{ fontSize: '1.25rem' }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
          <Skeleton variant="text" width="35%" />
          <Skeleton variant="text" width="35%" />
        </Box>
      </Box>
    </Card>
  );
}
