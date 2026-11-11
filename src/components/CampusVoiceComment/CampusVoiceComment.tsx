'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ReplyRounded from '@mui/icons-material/ReplyRounded';
import { useState } from 'react';
import type { Comment } from '@/types';
import { CampusVoiceCommentInput } from '../CampusVoiceCommentInput';
import { CampusVoiceUserMeta } from '../CampusVoiceUserMeta';

export const DEFAULT_COMMENT_MAX_DEPTH = 3;

export type CampusVoiceCommentProps = Omit<BoxProps, 'children'> & {
  comment: Comment;
  /** Responde a este comentário. */
  onReply: (parentId: string, body: string) => Promise<void>;
  /** Profundidade atual (0 = comentário de topo). */
  depth?: number;
  /** A partir desta profundidade as respostas deixam de ser indentadas. */
  maxDepth?: number;
};

/** Comentário com respostas encadeadas (recursivo). */
export function CampusVoiceComment({
  comment,
  onReply,
  depth = 0,
  maxDepth = DEFAULT_COMMENT_MAX_DEPTH,
  sx,
  ...rest
}: CampusVoiceCommentProps) {
  const [replying, setReplying] = useState(false);
  const authorName = `${comment.author.firstName} ${comment.author.lastName}`;
  const indentReplies = depth < maxDepth;

  const handleReply = async (body: string) => {
    await onReply(comment.id, body);
    setReplying(false);
  };

  return (
    <Box component="li" sx={[{ listStyle: 'none' }, ...(Array.isArray(sx) ? sx : [sx])]} {...rest}>
      <Stack spacing={1}>
        <CampusVoiceUserMeta name={authorName} createdAt={comment.createdAt} avatarUrl={comment.author.avatarUrl} size="small" />
        <Box sx={{ bgcolor: 'neutral.100', borderRadius: '12px', px: 1.75, py: 1.25 }}>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {comment.body}
          </Typography>
        </Box>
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
        {replying && (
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
            <CampusVoiceComment key={reply.id} comment={reply} onReply={onReply} depth={depth + 1} maxDepth={maxDepth} />
          ))}
        </Stack>
      )}
    </Box>
  );
}
