import { useEffect, useState } from 'react';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import { AutoVideo } from './AutoVideo';
import { getShowcase } from '@/services/showcase.service';
import { HERO_SHOWCASE_ID } from '@/constants/showcase';

/**
 * Full-bleed muted looping video behind the hero content.
 * Uses a landscape render from the curated recent-work selection; renders
 * nothing when the showcase has no playable video so the gradient hero stands
 * on its own.
 *
 * The scrim is theme-aware: light mode uses a light veil over the video so
 * dark hero copy stays high-contrast, while dark mode uses a dark veil so light
 * copy stays readable. The veil is denser on the copy side and lets more of
 * the video show toward the edge.
 */
export function HeroVideoBackground({
  children,
  minHeight = 420,
}: {
  children: React.ReactNode;
  minHeight?: number;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getShowcase([HERO_SHOWCASE_ID]).then((data) => {
      if (!alive) return;
      const videos = (data.videos ?? []).filter(
        (video) => Boolean(video?.url) && typeof video.score === 'number' && video.score >= 8,
      );
      const match = videos.find((video) => video.delivery?.includes(HERO_SHOWCASE_ID));
      const pick = match ?? videos[0];
      if (pick) setVideoUrl(pick.url);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Box sx={{ position: 'relative', overflow: 'hidden' }}>
      {videoUrl && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            '& video': { width: '100%', height: '100%', objectFit: 'cover' },
          }}
        >
          <AutoVideo
            src={videoUrl}
            radius={0}
            objectFit="cover"
            sx={{
              position: 'absolute',
              inset: 0,
              borderRadius: 0,
              opacity: isDark ? 0.86 : 0.72,
              filter: isDark ? 'saturate(1.05)' : 'saturate(0.9)',
            }}
          />
          {/* Theme-aware veil keeps hero typography crisp over the video */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: (t) =>
                t.palette.mode === 'dark'
                  ? {
                      xs: 'linear-gradient(180deg, rgba(11,11,20,0.96) 0%, rgba(11,11,20,0.9) 48%, rgba(11,11,20,0.96) 100%)',
                      md: 'linear-gradient(90deg, rgba(11,11,20,0.97) 0%, rgba(11,11,20,0.93) 55%, rgba(11,11,20,0.58) 100%)',
                    }
                  : {
                      xs: 'linear-gradient(180deg, rgba(244,246,251,0.97) 0%, rgba(244,246,251,0.92) 48%, rgba(244,246,251,0.97) 100%)',
                      md: 'linear-gradient(90deg, rgba(244,246,251,0.98) 0%, rgba(244,246,251,0.93) 55%, rgba(244,246,251,0.58) 100%)',
                    },
            }}
          />
        </Box>
      )}
      <Box sx={{ position: 'relative', minHeight }}>{children}</Box>
    </Box>
  );
}
