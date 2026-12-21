import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import { AutoVideo } from './AutoVideo';
import { getShowcase } from '@/services/showcase.service';
import { HERO_SHOWCASE_ID } from '@/constants/showcase';

/**
 * Full-bleed muted looping video behind the hero content.
 * Uses a landscape render from the curated recent-work selection; renders
 * nothing when the showcase has no playable video so the gradient hero stands
 * on its own.
 */
export function HeroVideoBackground({
  children,
  minHeight = 420,
}: {
  children: React.ReactNode;
  minHeight?: number;
}) {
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
          <AutoVideo src={videoUrl} radius={0} objectFit="cover" sx={{ position: 'absolute', inset: 0, borderRadius: 0 }} />
          {/* readability scrim so headline text stays crisp over the video */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(11,11,20,0.86) 0%, rgba(11,11,20,0.72) 45%, rgba(11,11,20,0.92) 100%)',
            }}
          />
        </Box>
      )}
      <Box sx={{ position: 'relative', minHeight }}>{children}</Box>
    </Box>
  );
}
