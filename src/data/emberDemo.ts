/**
 * The scripted Ember conversation on the home page. Nothing here calls the AI.
 * It mirrors what the app does: Ember builds instead of asking, workouts arrive
 * as a card you can start, and plans ask tap-to-answer questions first.
 * **double asterisks** mark the lime figures.
 */
export interface Exercise { name: string; sets: number; reps: string; kg?: number; superset?: number }
export interface Workout { name: string; exercises: Exercise[] }
export interface Plan { name: string; sub: string; days: string[] }
export interface Question { prompt: string; questions: { label: string; options: string[] }[]; next: string }
export interface Turn {
  /** What the visitor says. Also the button's label. */
  ask: string;
  reply: string;
  workout?: Workout;
  plan?: Plan;
  question?: Question;
  /** Replies offered next. */
  then: string[];
}

export const STARTERS = ['upper', 'today', 'plan', 'critique', 'deload'];

export const TURNS: Record<string, Turn> = {
  upper: {
    ask: 'Build me an upper body workout',
    reply: "Recovery's at **72%**, so we're opening heavy. Your bench is **2.5kg** off a PR, and your back hasn't been hit in four days.",
    workout: {
      name: 'Upper Body Strength',
      exercises: [
        { name: 'Barbell Bench Press', sets: 4, reps: '6', kg: 80 },
        { name: 'Barbell Row', sets: 4, reps: '8', kg: 70 },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10', kg: 26 },
        { name: 'Lat Pulldown', sets: 3, reps: '10', kg: 60 },
        { name: 'Lateral Raise', sets: 3, reps: '15', kg: 10, superset: 1 },
        { name: 'Triceps Pushdown', sets: 3, reps: '12', kg: 25, superset: 1 },
      ],
    },
    then: ['short', 'dumbbells', 'why'],
  },
  short: {
    ask: "I've only got 35 minutes",
    reply: 'Cut the accessories and paired the rest. Same heavy bench, **12 sets** instead of 20.',
    workout: {
      name: 'Upper Body, Express',
      exercises: [
        { name: 'Barbell Bench Press', sets: 3, reps: '6', kg: 80 },
        { name: 'Barbell Row', sets: 3, reps: '8', kg: 70 },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10', kg: 26, superset: 1 },
        { name: 'Lat Pulldown', sets: 3, reps: '10', kg: 60, superset: 1 },
      ],
    },
    then: ['dumbbells', 'why', 'plan'],
  },
  dumbbells: {
    ask: 'I only have dumbbells',
    reply: 'No problem. Same muscles, same effort, no barbell.',
    workout: {
      name: 'Upper Body, Dumbbells Only',
      exercises: [
        { name: 'Dumbbell Bench Press', sets: 4, reps: '8', kg: 32 },
        { name: 'One-Arm Dumbbell Row', sets: 4, reps: '10', kg: 30 },
        { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10', kg: 20 },
        { name: 'Lateral Raise', sets: 3, reps: '15', kg: 8, superset: 1 },
        { name: 'Dumbbell Curl', sets: 3, reps: '12', kg: 12, superset: 1 },
      ],
    },
    then: ['short', 'why', 'plan'],
  },
  why: {
    ask: 'Why bench first?',
    reply: "It's your heaviest lift and the one closest to a PR, so it gets you fresh. Rows go second because they don't tire the muscles you just pressed with.",
    then: ['short', 'plan', 'critique'],
  },
  today: {
    ask: 'What should I train today?',
    reply: "Legs. It's been **six days**, your sleep was solid, and you're recovered enough to squat heavy.",
    workout: {
      name: 'Lower Body Strength',
      exercises: [
        { name: 'Barbell Back Squat', sets: 4, reps: '5', kg: 110 },
        { name: 'Romanian Deadlift', sets: 3, reps: '8', kg: 90 },
        { name: 'Leg Press', sets: 3, reps: '12', kg: 160 },
        { name: 'Leg Curl', sets: 3, reps: '12', kg: 45, superset: 1 },
        { name: 'Standing Calf Raise', sets: 3, reps: '15', kg: 60, superset: 1 },
      ],
    },
    then: ['sore', 'upper', 'plan'],
  },
  sore: {
    ask: 'My legs are still sore',
    reply: "Then we don't squat on them. Going upper instead, and legs move to Thursday.",
    workout: {
      name: 'Upper Body Volume',
      exercises: [
        { name: 'Incline Dumbbell Press', sets: 4, reps: '10', kg: 26 },
        { name: 'Pull-Up', sets: 4, reps: '8' },
        { name: 'Seated Cable Row', sets: 3, reps: '12', kg: 55 },
        { name: 'Lateral Raise', sets: 3, reps: '15', kg: 10, superset: 1 },
        { name: 'Face Pull', sets: 3, reps: '15', kg: 20, superset: 1 },
      ],
    },
    then: ['plan', 'deload', 'critique'],
  },
  plan: {
    ask: 'Build me a training plan',
    reply: 'Two taps and I can build it.',
    question: {
      prompt: 'How do you want to run it?',
      questions: [
        { label: 'Days a week', options: ['3', '4', '5'] },
        { label: 'How long', options: ['4 weeks', '8 weeks', '12 weeks'] },
      ],
      next: 'planned',
    },
    then: [],
  },
  // Reached by answering the card; days and length are filled in from the taps.
  planned: {
    ask: '',
    reply: "Done. It adds weight as you go and the last week is a deload. Bench comes round **twice a week**, because that's the lift you're chasing.",
    then: ['upper', 'critique', 'deload'],
  },
  critique: {
    ask: 'Critique my push session',
    reply: "Good volume, wrong order. You hit **RPE 10** on your second set of incline, so your triceps were cooked before dips. And it's **14 sets** of chest against 6 for shoulders.",
    then: ['fix', 'upper', 'deload'],
  },
  fix: {
    ask: 'Fix it for me',
    reply: 'Dips move up, incline drops **5%**, and shoulders get their share.',
    workout: {
      name: 'Push Day, Rebalanced',
      exercises: [
        { name: 'Barbell Bench Press', sets: 4, reps: '6', kg: 80 },
        { name: 'Weighted Dip', sets: 3, reps: '8', kg: 10 },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10', kg: 24 },
        { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10', kg: 20 },
        { name: 'Lateral Raise', sets: 4, reps: '15', kg: 10 },
      ],
    },
    then: ['why', 'plan', 'today'],
  },
  deload: {
    ask: 'Should I deload this week?',
    reply: "Yes. Your strain has averaged **14.8** for a week and your sleep's dropped with it. Two light sessions, then back to it on Monday.",
    then: ['light', 'today', 'plan'],
  },
  light: {
    ask: 'Build me the light one',
    reply: "About **60%** of your usual load. You should finish feeling better than you started.",
    workout: {
      name: 'Deload, Full Body',
      exercises: [
        { name: 'Goblet Squat', sets: 2, reps: '10', kg: 20 },
        { name: 'Barbell Bench Press', sets: 2, reps: '8', kg: 50 },
        { name: 'Seated Cable Row', sets: 2, reps: '12', kg: 35 },
        { name: 'Back Extension', sets: 2, reps: '12' },
      ],
    },
    then: ['plan', 'upper', 'critique'],
  },
};

export const PLAN_DAYS: Record<string, string[]> = {
  '3': ['Full Body A', 'Full Body B', 'Full Body C'],
  '4': ['Upper', 'Lower', 'Upper', 'Lower'],
  '5': ['Push', 'Pull', 'Legs', 'Upper', 'Lower'],
};
