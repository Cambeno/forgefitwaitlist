/**
 * The public roadmap on the home page. Source of truth for what is planned:
 * vault, ForgeFit / "V1 Feature List and Roadmap". No dates in any column after
 * launch, and nothing about pricing until it's decided.
 */
export type RoadmapColumn = {
  stage: string;
  title: string;
  note: string;
  items: { name: string; detail: string }[];
};

export const roadmap: RoadmapColumn[] = [
  {
    stage: 'At launch',
    title: 'Version 1',
    note: 'Free on iPhone.',
    items: [
      { name: 'The logger', detail: 'Last session inline, lock-screen rest timer, supersets, templates, plate math, 281 exercises.' },
      { name: 'Ember, your AI coach', detail: 'Chat or talk. Builds workouts and plans, imports yours, logs sets mid-session.' },
      { name: 'Program critique', detail: 'A straight verdict on any program, pasted or photographed.' },
      { name: 'Readiness and body battery', detail: 'Sleep, HRV and resting heart rate from Apple Health, turned into how hard to go today.' },
      { name: 'Ranks, achievements and masteries', detail: 'Seven gem tiers, 35 achievements, a mastery track for every exercise.' },
      { name: 'Muscle heatmap', detail: "See what you've trained, and what you've been skipping." },
      { name: 'Progress tracking', detail: 'Photos, body measurements, goals, PRs and strength charts.' },
      { name: 'Strong import', detail: 'Bring your workout history with you.' },
    ],
  },
  {
    stage: 'Next',
    title: 'First updates',
    note: 'Straight after launch.',
    items: [
      { name: 'Reps in reserve', detail: 'Log how many reps you had left, and find out when your guesses start drifting.' },
      { name: 'kg and lbs', detail: 'Train in whichever unit your gym uses.' },
      { name: 'Share cards', detail: 'PRs, rank-ups, trophies and your week, ready to post.' },
      { name: 'Mastery rewards', detail: 'Titles, badges and profile borders you unlock by mastering lifts.' },
      { name: 'AI progress summary', detail: 'Your training trends, explained in plain words.' },
      { name: 'In-app feedback', detail: 'Tell us what to fix without leaving the app.' },
    ],
  },
  {
    stage: 'Version 2',
    title: 'The Forge and friends',
    note: 'The next big one.',
    items: [
      { name: 'The Forge', detail: 'Training earns you flames. Smelt them into gems and build a collection.' },
      { name: 'Community', detail: 'Follow friends, share workouts and react to their PRs.' },
      { name: 'The weekly Heat board', detail: 'See who trained the most consistently this week.' },
      { name: 'Trophy showcase', detail: 'Put your best lifts and rarest gems on your profile.' },
    ],
  },
  {
    stage: 'Later',
    title: 'Bigger pieces',
    note: 'In rough order.',
    items: [
      { name: 'Android', detail: 'The same app, with Health Connect.' },
      { name: 'Apple Watch', detail: 'Leave your phone in your bag.' },
      { name: 'More wearables', detail: 'WHOOP and Garmin alongside Apple Health.' },
      { name: 'Physique check', detail: "Photo feedback on what's growing and what's lagging." },
      { name: 'Light mode', detail: 'For the people who train at sunrise.' },
    ],
  },
];
