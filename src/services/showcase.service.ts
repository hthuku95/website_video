import { api } from '@/services/api';

export interface ShowcaseScene {
  kind: 'scene';
  url: string;
  source: string;
  theme: string;
  orientation: 'portrait' | 'landscape' | string;
  duration: number;
  title: string;
}

export interface ShowcaseVideo {
  kind: 'video';
  url: string;
  title: string;
  gig_type: string;
  orientation: 'portrait' | 'landscape' | string;
  delivery: string;
  score?: number;
  category?: string;
  completed_at?: string;
}

export interface ShowcaseResponse {
  success: boolean;
  scenes: ShowcaseScene[];
  videos: ShowcaseVideo[];
}

const cache = new Map<string, { data: ShowcaseResponse; at: number }>();
const TTL_MS = 5 * 60_000;

/**
 * Public marketing showcase from the API (`GET /api/showcase`).
 *
 * Returns curated scene clips + full renders harvested from real completed
 * deliveries. Pass `ids` to resolve a specific editorial selection of recent
 * studio renders. On failure we return empty arrays — pages render fine
 * without the wall.
 */
export async function getShowcase(ids: string[] = []): Promise<ShowcaseResponse> {
  const key = ids.length ? ids.join(',') : '__default__';
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  try {
    const res = await api.get<ShowcaseResponse>(
      '/api/showcase',
      ids.length ? { params: { ids: ids.join(',') } } : undefined,
    );
    const data: ShowcaseResponse = {
      success: !!res.data?.success,
      scenes: res.data?.scenes ?? [],
      videos: res.data?.videos ?? [],
    };
    cache.set(key, { data, at: Date.now() });
    return data;
  } catch {
    return { success: false, scenes: [], videos: [] };
  }
}
