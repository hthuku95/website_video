export interface CuratedShowcaseItem {
  id: string;
  label: string;
  tag: string;
  orientation: 'landscape' | 'portrait';
}

/**
 * Editorial selection of recent, visually audited studio renders.
 * IDs are resolved server-side through /api/showcase?ids=... so the wall stays
 * locked to strong recent work even after newer renders complete.
 */
export const CURATED_SHOWCASE: CuratedShowcaseItem[] = [
  {
    id: 'b162ea8c-c5e0-487a-ba8f-55379b92e4ca',
    label: 'Builders Republic — French Tech market film',
    tag: 'Product story',
    orientation: 'landscape',
  },
  {
    id: '80f1025f-934c-4100-bf80-a1940cd7b2be',
    label: 'Feedspot — Content discovery platform film',
    tag: 'Marketing',
    orientation: 'landscape',
  },
  {
    id: 'bd0c30dc-34cc-4479-867e-2190a519dc7d',
    label: 'Vrinsoft AU — Enterprise technology film',
    tag: 'B2B SaaS',
    orientation: 'landscape',
  },
  {
    id: '5f8afad8-449c-4b81-8bad-c2ac320ea776',
    label: 'Digcy Design — Product design film',
    tag: 'Product demo',
    orientation: 'landscape',
  },
  {
    id: 'c7ddbf89-fd0e-4d58-b4e3-8294064c6b37',
    label: 'CodeGear Tech — Web development studio film',
    tag: 'Web studio',
    orientation: 'landscape',
  },
  {
    id: 'b321c0ab-1af3-4deb-bd81-ce32fc4ee236',
    label: 'OSEE Tech — Live-stream switcher film',
    tag: 'Hardware',
    orientation: 'landscape',
  },
];

export const CURATED_SHOWCASE_IDS = CURATED_SHOWCASE.map((item) => item.id);

/** Landscape hero backdrop — Builders Republic market film. */
export const HERO_SHOWCASE_ID = 'b162ea8c-c5e0-487a-ba8f-55379b92e4ca';
