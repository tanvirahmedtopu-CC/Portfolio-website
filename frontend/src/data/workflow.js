import { films } from './films';
import shots from './shots.json';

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
    text: 'I pull recent Reels from the brands you compete with and compare each one with that account’s usual views. Most land near the average. A few break away, and those are the ones worth studying.',
    get: 'A shortlist of Reels that beat their own account',
    tools: 'vidIQ, ScrapeCreators, Claude',
  },
  {
    id: 'hooks',
    title: 'Pull out the best hooks',
    text: 'Each winner gets cut down to its first three seconds: the line, the first frame, the sound. I note why it works, then write new hooks for your brand in the same shape.',
    get: 'Hooks in your own words, each tied to a pattern that works',
    tools: 'Claude, ChatGPT',
  },
  {
    id: 'footage',
    title: 'Make the footage',
    text: 'The strongest hook becomes a script and a shot list. Your own clips go in first. AI fills the gaps with presenters, product shots, B-roll and voiceover.',
    get: 'Every shot and the voice, ready to cut',
    tools: 'Higgsfield, Seedance, Kling, Veo, Runway, Arcads, HeyGen, Midjourney, ElevenLabs',
  },
  {
    id: 'edit',
    title: 'Cut it in DaVinci Resolve',
    text: 'This part is by hand. Pacing, captions, color and sound come together in one timeline, and it stays there until the first three seconds earn the next ones.',
    get: 'A finished vertical video, graded, mixed and captioned',
    tools: 'DaVinci Resolve, with CapCut Pro for quick versions',
  },
];

export const hooks = [
  { line: 'You’re washing your face wrong.', why: 'Points at a mistake' },
  { line: 'If you have dark spots left over from acne…', why: 'Names the problem', chosen: true },
  { line: 'I stopped using serum for 30 days.', why: 'Promises a result' },
];

// Four shots from the film itself. The caption is the one burned into that part of the cut.
export const shotList = [
  { name: 'AI presenter', caption: 'left over from acne', mosaic: shots[0], src: `${base}shot-1.webp` },
  { name: 'Ingredient', caption: 'a spoon of flour', mosaic: shots[1], src: `${base}shot-2.webp` },
  { name: 'Demo', caption: 'natural acids', mosaic: shots[2], src: `${base}shot-3.webp` },
  { name: 'Close-up', caption: 'ten minutes at night', mosaic: shots[3], src: `${base}shot-4.webp` },
];

export const cut = { src: `${base}cut.mp4`, seconds: 8 };

// Page names as they appear in DaVinci Resolve.
export const pages = [
  { name: 'Edit', note: 'Cuts land on the words.' },
  { name: 'Color', note: 'From flat to finished.' },
  { name: 'Fairlight', note: 'Voice in front, music under it.' },
  { name: 'Deliver', note: 'Vertical, captioned, ready to post.' },
];
