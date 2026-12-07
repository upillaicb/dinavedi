import type { BreakingAlert, HomeFront } from '../types';

export const homeFront: HomeFront = {
  lead: { articleId: 101, headlineDisplay: 'both' },
  topStories: [
    { articleId: 103 },
    { articleId: 113, headlineDisplay: 'both' },
    { articleId: 105 },
    { articleId: 112 },
  ],
  opinion: [{ articleId: 110 }, { articleId: 111 }],
  blocks: [
    { section: 'kerala', slots: [{ articleId: 115 }, { articleId: 102 }] },
    { section: 'business', slots: [{ articleId: 104 }, { articleId: 114 }] },
    { section: 'sports', slots: [{ articleId: 107 }, { articleId: 108 }] },
    { section: 'world', slots: [{ articleId: 106 }, { articleId: 116 }] },
  ],
};

export const alerts: BreakingAlert[] = [
  {
    id: 'alert-rain-idukki',
    headline: {
      en: 'Orange alert in Idukki and Wayanad; avoid night travel in hill areas',
      ml: 'ഇടുക്കിയിലും വയനാട്ടിലും ഓറഞ്ച് അലർട്ട്',
    },
    display: 'both',
    articleId: 101,
    issuedAt: '2026-12-06T07:15:00+05:30',
  },
];
