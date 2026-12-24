// All the words and facts on the page, in one place.

export const contact = {
  email: 'tanvir@tatmedia.xyz',
  instagram: { label: '@tanvir.ahmed.topu', href: 'https://instagram.com/tanvir.ahmed.topu' },
  github: { label: '@tanvirahmedtopu', href: 'https://github.com/tanvirahmedtopu' },
};

// Order matters: this is the page, top to bottom. Every label gets a place in the menu.
export const chapters = [
  { id: 'top', tone: 'ink' },
  { id: 'portfolio', label: 'Work', tone: 'ink' },
  { id: 'ai', label: 'AI workflow', short: 'AI', tone: 'ink' },
  { id: 'social-media', label: 'Brands', tone: 'paper' },
  { id: 'about', label: 'About', tone: 'paper' },
  { id: 'services', label: 'Services', tone: 'ink' },
  { id: 'contact', tone: 'ink' },
];

const shot = (name) => `${process.env.PUBLIC_URL}/media/brands/${name}.webp`;

// Follower counts are read off the profile screenshots shown next to them (February 2026).
export const brands = [
  {
    name: 'HP',
    work: 'How-to explainer for the Tech Takes YouTube channel',
    short: 'Tech Takes explainer',
    cover: shot('hp-tech-takes'),
    coverTitle: 'HP Printer to WiFi: 4 easy methods',
    credits: 'Script pacing, AI voiceover, motion graphics and the final edit.',
    film: 'hp-printer',
  },
  { name: 'Big Life Journal', platform: 'Instagram', followers: 1500000, shots: [shot('big-life-journal')] },
  { name: 'The Edge of Show', platform: 'YouTube', followers: 132000, shots: [shot('edge-of-show')] },
  { name: 'Centric', platform: 'Instagram', followers: 101000, shots: [shot('centric')] },
  { name: 'Marugame Udon', platform: 'Instagram', followers: 38500, shots: [shot('marugame-udon')], focus: '50% 0' },
  { name: 'HalalMeals', platform: 'Instagram', followers: 35100, shots: [shot('halal-meals')] },
  {
    name: 'Nada Manley Style',
    platform: 'YouTube, Instagram',
    followers: 23600 + 4164,
    shots: [shot('nada-manley-youtube'), shot('nada-manley-instagram')],
  },
  { name: 'Resonate Media', platform: 'Instagram', followers: 21200, shots: [shot('resonate-media')] },
  { name: 'Avaris Corporation', platform: 'Instagram', followers: 12800, shots: [shot('avaris')] },
  { name: 'Moving to Idaho', platform: 'YouTube', followers: 3630, shots: [shot('moving-to-idaho')] },
];

export const followersTotal = brands.reduce((total, brand) => total + (brand.followers || 0), 0);

export const compact = (n) =>
  n >= 1e6 ? `${(Math.floor(n / 1e5) / 10).toString()}M` : n >= 1e3 ? `${(Math.floor(n / 100) / 10).toString()}K` : String(n);

// From the public CV, October 2026.
export const experience = [
  {
    when: '2022 to now',
    role: 'Founder and lead video strategist',
    where: 'TATMedia',
    note: 'Short-form video, AI content and social media for brands, mostly in the US.',
  },
  {
    when: 'Sep 2025 to now',
    role: 'Content management and AI content',
    where: 'Safe and Well DBT',
    note: 'Runs the Instagram and Facebook content for a therapy practice, from Reels to Meta ads.',
  },
  {
    when: '2026',
    role: 'AI UGC video producer',
    where: 'Maverick Creative',
    note: 'AI UGC ads for health and supplement brands, with the same AI characters across every ad.',
  },
  {
    when: '2026',
    role: 'Short-form video editor',
    where: 'Gabriel Fine Jewelers',
    note: 'Talking-head and unboxing videos cut from footage shot in the store.',
  },
  {
    when: 'Contract',
    role: 'Explainer video producer',
    where: 'HP, Tech Takes',
    note: 'A YouTube how-to taken through several review rounds to HP brand standards.',
  },
  {
    when: 'Nov to Dec 2024',
    role: 'TikTok account manager',
    where: 'The Edge of Show',
    note: 'Planned, edited and posted for the account.',
  },
];

export const services = [
  {
    name: 'Short-form editing',
    text: 'Reels, TikToks and Shorts. Hooks, pacing, animated captions and sound.',
    kind: 'short',
  },
  {
    name: 'Brand stories',
    text: 'Interviews, campaigns and longer edits, built around the people in them.',
    kind: 'brand',
  },
  {
    name: 'AI video and UGC ads',
    text: 'AI presenters, product films and voiceover, with hook variations you can test against each other.',
    kind: 'ai',
  },
  {
    name: 'Social media management',
    text: 'Strategy, content calendars, scripts, editing and posting for Instagram, TikTok, YouTube and Facebook.',
    href: '#social-media',
    link: 'See the brands',
  },
];
