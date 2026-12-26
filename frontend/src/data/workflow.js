import { films } from './films';

const base = `${process.env.PUBLIC_URL}/media/workflow/`;

export const film = films.find((entry) => entry.id === 'ai-ugc');

// Socialinsider: average three-second skip rate between 60.5% and 65.5% by account size,
// from 9,771,822 Reels. Updated 3 December 2026.
export const source = {
  label: 'Socialinsider, 9.7\u00a0million\u00a0Reels,\u00a02026',
  href: 'https://www.socialinsider.io/blog/instagram-reels-statistics/',
};

// Tools are named without version numbers so the page does not go out of date.
export const steps = [
  {
    id: 'research',
    title: 'Study the competition',
    text: 'I pull recent Reels from your competitors and check each one against that account’s usual views. The few that break away are worth studying.',
    tools: 'vidIQ, ScrapeCreators, Claude',
  },
  {
    id: 'hooks',
    title: 'Pull out the best hooks',
    text: 'The winner gets cut down to its first three seconds. I note why it works, then write new hooks for your brand in the same shape.',
    tools: 'Claude, ChatGPT',
  },
  {
    id: 'footage',
    title: 'Make the footage',
    text: 'The hook becomes a script and a shot list. Your own clips go in first. AI makes the presenters, product shots and voice you don’t have.',
    tools: 'Higgsfield, Seedance, Kling, Veo, Runway, Arcads, HeyGen, Midjourney, ElevenLabs',
  },
  {
    id: 'edit',
    title: 'Cut it in DaVinci Resolve',
    text: 'By hand, in one timeline. Pacing, captions, color and sound, until the first three seconds earn the next ones.',
    tools: 'DaVinci Resolve, with CapCut Pro for quick versions',
  },
];

// The example feed. The Reels are drawn and the numbers only show the idea, which the page says next to them.
export const feed = [
  { kind: 'night', text: 'My night routine', views: '9K' },
  { kind: 'ranked', text: '4 serums, ranked', views: '12K' },
  { kind: 'marks', text: 'Acne marks? Watch this.', views: '1.2M', rank: 1 },
  { kind: 'haul', text: 'Drugstore haul', views: '7K' },
  { kind: 'washing', text: 'You’re washing your face wrong', views: '640K', rank: 0 },
  { kind: 'mask', text: '10-minute mask', views: '11K' },
  { kind: 'texture', text: 'The best texture', views: '8K' },
  { kind: 'before', text: 'Before and after', views: '14K' },
  { kind: 'unbox', text: 'Unboxing my order', views: '6K' },
  { kind: 'mirror', text: 'Get ready with me', views: '10K' },
  { kind: 'tools', text: 'What’s on my shelf', views: '9K' },
  { kind: 'stopped', text: 'I stopped using serum for 30 days', views: '870K', rank: 2 },
];

// The first line of the finished film.
export const yourHook = 'If you have dark spots left over from acne…';

// Four shots from the film itself, and the storyboard drawn from each.
export const shotList = [
  { name: 'Presenter', src: `${base}shot-1.webp`, sketch: `${base}sketch-1.webp` },
  { name: 'Ingredients', src: `${base}shot-2.webp`, sketch: `${base}sketch-2.webp` },
  { name: 'Demo', src: `${base}shot-3.webp`, sketch: `${base}sketch-3.webp` },
  { name: 'Close-up', src: `${base}shot-4.webp`, sketch: `${base}sketch-4.webp` },
];

export const cut = { src: `${base}cut.mp4`, seconds: 8 };

// What the picture is showing, said the way a Reel says it.
export const captions = [
  { from: 0, text: 'Reels from your competitors.' },
  { from: 0.42, text: 'Most get average views.' },
  { from: 0.68, text: 'These three took off.' },
  { from: 1.03, text: 'I open up the winner.' },
  { from: 1.42, text: 'Only the first 3 seconds stay.' },
  { from: 1.8, text: 'Same idea, written for you.' },
  { from: 2.12, text: 'The hook becomes a storyboard.' },
  { from: 2.46, text: 'The storyboard becomes footage.' },
  { from: 2.72, text: 'Then the voice.' },
  { from: 3.06, text: 'It all lands in one timeline.' },
  { from: 3.5, text: 'Cut, color, sound, captions.' },
  { from: 3.8, text: 'Ready for that same feed.' },
];

// The moment that sums up each step, for a page without motion.
export const stills = [0.96, 1.4, 2.96, 3.97];
