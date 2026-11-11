'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import ReplyRounded from '@mui/icons-material/ReplyRounded';
import { useState } from 'react';
import type { Comment } from '@/types';
import { CampusVoiceCommentInput } from '../CampusVoiceCommentInput';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';
import { CampusVoiceUserMeta } from '../CampusVoiceUserMeta';

export const DEFAULT_COMMENT_MAX_DEPTH = 3;

export type CampusVoiceCommentProps = Omit<BoxProps, 'children'> & {
  comment: Comment;
  /** Responde a um comentário. O botão "Responder" só aparece se a API disser `canReply`. */
  onReply?: (parentId: string, body: string) => Promise<void>;
  /** Apaga um comentário. O botão só aparece se a API disser `canDelete`. */
  onDelete?: (comment: Comment) => void;
  /** Profundidade atual (0 = comentário de topo). */
  depth?: number;
  /** A partir desta profundidade as respostas deixam de ser indentadas. */
  maxDepth?: number;
};

/** Comentário com respostas encadeadas (recursivo). */
export function CampusVoiceComment({
  comment,
  onReply,
  onDelete,
  depth = 0,
  maxDepth = DEFAULT_COMMENT_MAX_DEPTH,
  sx,
  ...rest
}: CampusVoiceCommentProps) {
  const [replying, setReplying] = useState(false);
  const authorName = comment.author.name;
  const canReply = comment.canReply && Boolean(onReply);
  const indentReplies = depth < maxDepth;
  const showDelete = comment.canDelete && Boolean(onDelete);

  const handleReply = async (body: string) => {
    await onReply?.(comment.id, body);
    setReplying(false);
  };

  return (
    <Box component="li" sx={[{ listStyle: 'none' }, ...(Array.isArray(sx) ? sx : [sx])]} {...rest}>
      <Stack spacing={1}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minHeight: showDelete ? 44 : undefined }}>
          <CampusVoiceUserMeta
            name={authorName}
            createdAt={comment.createdAt}
            createdAtLabel={comment.createdAtLabel}
            size="small"
            sx={{ flex: 1 }}
          />
          {showDelete && (
            <CampusVoiceIconBtn
              aria-label={`Apagar comentário de ${authorName}`}
              onClick={() => onDelete?.(comment)}
              size="small"
              sx={{ mr: -1, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
            >
              <DeleteOutlineRounded fontSize="small" />
            </CampusVoiceIconBtn>
          )}
        </Box>
        <Box sx={{ bgcolor: 'neutral.100', borderRadius: '12px', px: 1.75, py: 1.25 }}>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {comment.body}
          </Typography>
        </Box>
        {canReply && (
          <Box>
            <Button
              size="small"
              color="secondary"
              startIcon={<ReplyRounded />}
              onClick={() => setReplying((open) => !open)}
              aria-expanded={replying}
              aria-label={`Responder a ${authorName}`}
              sx={{ ml: -1, color: 'text.secondary', fontSize: '0.875rem', px: 1 }}
            >
              Responder
            </Button>
          </Box>
        )}
        {canReply && replying && (
          <CampusVoiceCommentInput
            autoFocus
            label={`Resposta a ${authorName}`}
            placeholder={`Responder a ${comment.author.firstName}...`}
            onSubmit={handleReply}
            onCancel={() => setReplying(false)}
          />
        )}
      </Stack>

      {comment.replies.length > 0 && (
        <Stack
          component="ul"
          spacing={2}
          aria-label={`Respostas a ${authorName}`}
          sx={{
            p: 0,
            m: 0,
            mt: 2,
            ...(indentReplies && { ml: 1.5, pl: 2, borderLeft: 2, borderColor: 'divider' }),
          }}
        >
          {comment.replies.map((reply) => (
            <CampusVoiceComment
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onDelete={onDelete}
              depth={depth + 1}
              maxDepth={maxDepth}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}
