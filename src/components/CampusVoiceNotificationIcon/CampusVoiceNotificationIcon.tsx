import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import ReplyRounded from '@mui/icons-material/ReplyRounded';
import TrendingDownRounded from '@mui/icons-material/TrendingDownRounded';
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { ComponentType } from 'react';
import type { NotificationType } from '@/types';

const ICONS: Record<NotificationType, ComponentType<SvgIconProps>> = {
  comment: ChatBubbleOutlineRounded,
  reply: ReplyRounded,
  score_positive: TrendingUpRounded,
  score_negative: TrendingDownRounded,
  suggestion_applied: CheckCircleOutlineRounded,
  suggestion_deleted: DeleteOutlineRounded,
  poll_opened: HowToVoteOutlined,
  poll_closed: LockOutlined,
  role_promoted: AdminPanelSettingsOutlined,
  role_demoted: AdminPanelSettingsOutlined,
};

export type CampusVoiceNotificationIconProps = SvgIconProps & { type: NotificationType };

/** Ícone de cada tipo de notificação. */
export function CampusVoiceNotificationIcon({ type, ...rest }: CampusVoiceNotificationIconProps) {
  const Icon = ICONS[type];
  return <Icon {...rest} />;
}
