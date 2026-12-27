import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material';
import { websiteVideoService } from '@/services/websiteVideo.service';
import type { Revision } from '@/types/websiteVideo.types';

interface RevisionDialogProps {
  video: { id: string; title: string } | null;
  onClose: () => void;
  onQueued?: () => void;
}

export function RevisionDialog({ video, onClose, onQueued }: RevisionDialogProps) {
  const [instruction, setInstruction] = useState('');
  const [preserveNarration, setPreserveNarration] = useState(true);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!video) return;
    setInstruction('');
    setMessage('');
    setError('');
    setPreserveNarration(true);
    setLoadingHistory(true);
    websiteVideoService
      .listRevisions(video.id)
      .then(setRevisions)
      .catch(() => setRevisions([]))
      .finally(() => setLoadingHistory(false));
  }, [video]);

  const submit = async () => {
    if (!video) return;
    if (instruction.trim().length < 3) {
      setError('Please describe the change first.');
      return;
    }
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const res = await websiteVideoService.createRevision(video.id, {
        instruction: instruction.trim(),
        preserve_narration: preserveNarration,
      });
      setMessage(
        res.message ||
          `Revision #${res.revision_number ?? ''} queued. The current video stays live until the revision passes QA.`
      );
      setInstruction('');
      onQueued?.();
      try {
        setRevisions(await websiteVideoService.listRevisions(video.id));
      } catch {
        /* history refresh is best-effort */
      }
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Failed to queue revision');
    } finally {
      setSubmitting(false);
    }
  };

  const openChat = async () => {
    if (!video) return;
    setOpeningChat(true);
    setError('');
    try {
      const res = await websiteVideoService.createWorkspaceGrant(video.id);
      if (!res.chat_url) throw new Error('Workspace URL missing');
      const token = localStorage.getItem('auth_token') || localStorage.getItem('authToken') || '';
      const url = `${res.chat_url}${token ? '#token=' + encodeURIComponent(token) : ''}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'Workspace access is not available for this video');
    } finally {
      setOpeningChat(false);
    }
  };

  return (
    <Dialog open={Boolean(video)} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit video</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {video?.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Describe what to change. The current video stays live on its delivery page until the revised
          version passes QA.
        </Typography>

        {message && (
          <Alert severity="success" sx={{ mb: 1.5 }}>
            {message}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          multiline
          minRows={4}
          label="What should change?"
          placeholder="e.g. Remove the holiday framing; replace scene 2 with a product UI close-up and an SVG workflow diagram; keep the narration and timing."
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          disabled={submitting}
        />
        <FormControlLabel
          sx={{ mt: 1 }}
          control={
            <Checkbox
              checked={preserveNarration}
              onChange={(e) => setPreserveNarration(e.target.checked)}
              disabled={submitting}
            />
          }
          label="Keep existing narration and timing when possible"
        />

        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
            Revision history
          </Typography>
          {loadingHistory ? (
            <CircularProgress size={16} />
          ) : revisions.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No revisions yet.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {revisions.map((r) => (
                <Box
                  key={r.id}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1.5,
                    px: 1.25,
                    py: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Revision #{r.revision_number}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ textTransform: 'capitalize' }}
                    >
                      {r.status.replaceAll('_', ' ')}
                      {typeof r.qa_score === 'number' ? ` · QA ${r.qa_score}/10` : ''}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {r.instruction}
                  </Typography>
                  {r.error_message && (
                    <Typography variant="caption" color="error" sx={{ display: 'block' }}>
                      {r.error_message}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={openChat} disabled={openingChat || submitting}>
          {openingChat ? 'Opening…' : 'Open in chat workspace'}
        </Button>
        <Button onClick={onClose} disabled={submitting}>
          Close
        </Button>
        <Button
          variant="contained"
          onClick={submit}
          disabled={submitting || instruction.trim().length < 3}
        >
          {submitting ? 'Queueing…' : 'Queue revision'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
