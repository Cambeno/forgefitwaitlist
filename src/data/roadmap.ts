/**
 * Public roadmap, shown on the home page (#roadmap).
 *
 * Pro / subscriptions are deliberately left off until what's in Pro is decided.
 *
 * Keep it honest: "At launch" lists only what ships in V1, and the later
 * columns say "planned", never a date. Internal source of truth is the vault
 * note "V1 Feature List and Roadmap"; update both together.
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
    title: 'Version 1.0',
    note: 'Free on iPhone.',
    items: [
      { name: 'The logger', detail: 'Last-session numbers inline, lock-screen rest timer, supersets, templates, plate math.' },
      { name: 'Ember, your AI coach', detail: 'Chat or talk, full workouts, plans built or imported, sets logged mid-session.' },
      { name: 'Program critique', detail: 'A straight verdict on any program, pasted or photographed.' },
      { name: 'Recovery from Apple Health', detail: 'Sleep, HRV and resting heart rate turned into a daily readiness score.' },
      { name: 'Ranks, achievements and masteries', detail: 'Seven gem tiers, 35 achievements, a mastery track for every exercise.' },
      { name: 'Strong import', detail: 'Bring your workout history with you.' },
    ],
  },
  {
    stage: 'Next',
    title: 'Straight after launch',
    note: 'The first updates.',
    items: [
      { name: 'Reps in reserve', detail: 'Log how many reps you had left, and get told when your effort starts drifting.' },
      { name: 'kg and lbs', detail: 'Train in whichever unit your gym uses.' },
      { name: 'Mastery rewards', detail: 'Titles, badges and profile borders you unlock by mastering lifts.' },
      { name: 'In-app feedback', detail: 'Tell us what to fix without leaving the app.' },
    ],
  },
  {
    stage: 'Later',
    title: 'Planned',
    note: 'Bigger pieces, in rough order.',
    items: [
      { name: 'Community', detail: 'Share workouts and follow friends, launched with proper reporting and moderation.' },
      { name: 'Android', detail: 'The same app, on the other half of the gym.' },
      { name: 'More wearables', detail: 'WHOOP and Garmin alongside Apple Health.' },
    ],
  },
];
