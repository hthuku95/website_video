import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { getShowcase, type ShowcaseVideo } from '@/services/showcase.service';
import {
  CURATED_SHOWCASE,
  CURATED_SHOWCASE_IDS,
  type CuratedShowcaseItem,
} from '@/constants/showcase';
import { PATHS } from '@/routes/paths';

function deliveryUuid(video: ShowcaseVideo): string {
  const match = video.delivery?.match(/\/delivery\/([0-9a-f-]+)/i);
  return match ? match[1].toLowerCase() : '';
}

function resolveCurated(videos: ShowcaseVideo[]) {
  const byId = new Map<string, ShowcaseVideo>();
  for (const video of videos) {
    if (!video?.url || typeof video.score !== 'number' || video.score < 8) continue;
    const id = deliveryUuid(video);
    if (id) byId.set(id, video);
  }
  return CURATED_SHOWCASE.map((item) => {
    const video = byId.get(item.id);
    return video ? { video, item } : null;
  }).filter((entry): entry is { video: ShowcaseVideo; item: CuratedShowcaseItem } => Boolean(entry));
}

function VideoTile({ video, item }: { video: ShowcaseVideo; item: CuratedShowcaseItem }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.2, rootMargin: '100px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || failed || invalid) return;
    const reduce = typeof window !== 'undefined'
      && window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (inView && !reduce) el.play().catch(() => undefined);
    else el.pause();
  }, [inView, failed, invalid]);

  if (invalid) return null;

  return (
    <Box
      component="a"
      href={video.delivery}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch ${item.label}`}
      sx={{
        position: 'relative',
        display: 'block',
        overflow: 'hidden',
        textDecoration: 'none',
        color: 'inherit',
        aspectRatio: '16 / 9',
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: (theme) =>
          theme.palette.mode === 'dark'
            ? '0 8px 24px rgba(0,0,0,0.34)'
            : '0 8px 24px rgba(30,27,46,0.08)',
        transition: 'transform 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: 'rgba(129,140,248,0.55)',
          boxShadow: '0 16px 36px rgba(11,11,20,0.28)',
        },
        '&:hover .showcase-video': { transform: 'scale(1.025)' },
        '&:hover .showcase-play': { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '3px' },
      }}
    >
      {failed ? (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            background:
              'radial-gradient(circle at 25% 20%, rgba(99,102,241,0.24), transparent 45%), linear-gradient(145deg,#141420,#0b0b14)',
          }}
        />
      ) : (
        <video
          ref={ref}
          className="showcase-video"
          src={video.url}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => {
            const duration = event.currentTarget.duration;
            if (Number.isFinite(duration) && duration > 0 && duration < 10) setInvalid(true);
          }}
          onLoadedData={() => setReady(true)}
          onError={() => setFailed(true)}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: ready ? 1 : 0,
            transform: 'scale(1)',
            transition: 'opacity 0.45s ease, transform 0.4s ease',
            background: '#141420',
          }}
        />
      )}

      {!ready && !failed && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, #141420 0%, #1c1c2d 50%, #141420 100%)',
          }}
        />
      )}

      <Box
        className="showcase-play"
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 44,
          height: 44,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(11,11,20,0.62)',
          border: '1px solid rgba(255,255,255,0.24)',
          backdropFilter: 'blur(8px)',
          pointerEvents: 'none',
          opacity: 0,
          transform: 'translate(-50%, -50%) scale(0.92)',
          transition: 'opacity 0.2s ease, transform 0.2s ease',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#eef0ff" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          top: 10,
          left: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          px: 1,
          py: 0.5,
          borderRadius: '999px',
          bgcolor: 'rgba(11,11,20,0.72)',
          border: '1px solid rgba(255,255,255,0.18)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'success.main' }} />
        <Typography variant="caption" sx={{ color: '#eef0ff', fontWeight: 700, lineHeight: 1, letterSpacing: '0.01em' }}>
          {video.score}/10 Studio QA
        </Typography>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          top: 10,
          right: 10,
          px: 1,
          py: 0.5,
          borderRadius: '999px',
          bgcolor: 'rgba(11,11,20,0.72)',
          border: '1px solid rgba(255,255,255,0.18)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: 'rgba(238,240,255,0.82)', fontWeight: 600, lineHeight: 1, letterSpacing: '0.02em' }}
        >
          {item.tag}
        </Typography>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          inset: 'auto 0 0 0',
          px: { xs: 1.75, sm: 2 },
          pt: 5,
          pb: { xs: 1.5, sm: 1.75 },
          background:
            'linear-gradient(180deg, rgba(11,11,20,0) 0%, rgba(11,11,20,0.72) 55%, rgba(11,11,20,0.95) 100%)',
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 700,
            color: '#eef0ff',
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item.label}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mt: 0.75 }}>
          <Typography
            variant="caption"
            sx={{ color: 'rgba(238,240,255,0.68)', fontWeight: 600 }}
          >
            Landing page film
          </Typography>
          <Typography variant="caption" sx={{ color: '#a5b4fc', fontWeight: 700, whiteSpace: 'nowrap' }}>
            Watch sample ↗
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export function ShowcaseWall({
  title = 'Made with Video Sync',
  subtitle = 'A sample of recent videos produced end-to-end from real websites — brief, script, voiceover, animation, sound, and final render.',
  maxScenes = 6,
  ctaLabel = 'Make mine',
}: {
  title?: string;
  subtitle?: string;
  maxScenes?: number;
  ctaLabel?: string;
}) {
  const [entries, setEntries] = useState<{ video: ShowcaseVideo; item: CuratedShowcaseItem }[]>([]);

  useEffect(() => {
    let alive = true;
    getShowcase(CURATED_SHOWCASE_IDS).then((data) => {
      if (!alive) return;
      setEntries(resolveCurated(data.videos).slice(0, Math.max(1, maxScenes)));
    });
    return () => {
      alive = false;
    };
  }, [maxScenes]);

  if (entries.length === 0) return null;

  return (
    <Box component="section" sx={{ py: { xs: 6, md: 8 } }}>
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography
          variant="overline"
          sx={{ color: 'primary.light', fontWeight: 700, letterSpacing: '0.14em' }}
        >
          Recent deliveries
        </Typography>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800, letterSpacing: '-0.02em', mt: 0.25, mb: 1 }}
        >
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 660 }}>
          {subtitle}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 2.5 },
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
          },
        }}
      >
        {entries.map(({ video, item }) => (
          <VideoTile key={item.id} video={video} item={item} />
        ))}
      </Box>

      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <Button variant="contained" size="large" component={RouterLink} to={PATHS.REGISTER}>
          {ctaLabel}
        </Button>
      </Box>
    </Box>
  );
}
