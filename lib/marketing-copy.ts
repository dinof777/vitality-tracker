// The words on the two marketing pages (ConsumerMarketing and /pro). They live
// here, not inside those client components, so the Markdown copies served to AI
// tools (lib/aiPages.ts) print the same text a visitor reads.
import { SAMPLE_EXERCISES, EQUIPMENT_ORDER } from '@/lib/exercises';

const EXERCISES = SAMPLE_EXERCISES.length;
const EQUIP = EQUIPMENT_ORDER.length;

export const CONSUMER_FEATURES = [
  {
    icon: '🎯',
    title: 'Goals-first setup',
    body: "Tell us your goal — build muscle, lose weight, general fitness, or recover an area — and every workout's shaped around it from your first session.",
  },
  {
    icon: '🏋️',
    title: `${EXERCISES} illustrated exercises`,
    body: `Every move shown, not just named. Filter to the ${EQUIP} equipment types you actually own — dumbbells, bands, bodyweight, or gym machines.`,
  },
  {
    icon: '⚡',
    title: 'Build in seconds',
    body: "Pick a focus, your equipment, and how long you've got. Live Elevated assembles the workout — you don't have to.",
  },
  {
    icon: '⏱️',
    title: 'Send to SyncroFit',
    body: "One tap hands your workout to SyncroFit's interval, AMRAP, or EMOM timer — cues and images ride along, no re-typing.",
  },
  {
    icon: '📈',
    title: 'Progressive overload, tracked',
    body: 'Log weight and reps per set. Every exercise remembers your last session and shows a sparkline, so you can see yourself getting stronger.',
  },
  {
    icon: '✅',
    title: 'Daily 5',
    body: "Five daily habits, one tap each, streak-tracked — the stuff that matters even on a day you don't lift.",
  },
  {
    icon: '📅',
    title: 'Save it, plan your week',
    body: 'Turn a workout into a routine, then schedule it across your week so "what do I do today" is already answered.',
  },
  {
    icon: '🔓',
    title: 'Free, no account',
    body: 'The whole app runs from your device. No login, no signup wall, to start training.',
  },
];

export const CONSUMER_STEPS = [
  {
    n: '1',
    title: 'Pick your focus',
    body: 'Full Body, a pillar (Strength / Cardio / Balance / Flexibility), or drill into one muscle or joint.',
  },
  {
    n: '2',
    title: 'Set equipment & time',
    body: "Tell it what you've got and how many minutes you have; the length dial adjusts the exercise count on the fly.",
  },
  {
    n: '3',
    title: 'Tap Build',
    body: 'Live Elevated assembles a workout from the library that matches your focus, equipment, and intensity.',
  },
  {
    n: '4',
    title: 'Log it, or send it',
    body: "Log sets right here with progressive overload, or hand it to SyncroFit's timer in one tap.",
  },
];

export const SYNCROFIT_STEPS = [
  { title: 'Make a timer', body: 'Set your work, rest, and rounds.' },
  { title: 'Group them', body: 'Stack timers into a full workout or circuit.' },
  { title: 'Share it', body: 'Send it to anyone by QR code or link.' },
];

export const PRO_FEATURES = [
  { icon: '🎨', title: 'Brand autopilot', body: 'Paste your website — we pull your logo, colors, and name automatically. Your app, looking like you, in seconds.' },
  { icon: '🏋️', title: 'Your own library', body: `${EXERCISES} illustrated exercises, plus your own custom exercises and the names your gym actually uses.` },
  { icon: '📲', title: 'Build & share', body: 'Generate a workout, print it with a QR code, and your client scans to load and run it.' },
  { icon: '⏱️', title: 'SyncroFit built in', body: 'Push workouts straight to the SyncroFit interval timer — no copying, no fuss.' },
  { icon: '📊', title: 'Real engagement', body: 'See which routines your clients import and finish — with durations — not just guesses.' },
  { icon: '🌐', title: 'Your own address', body: 'liveelevatedpro.app/g/yourgym — or bring your own custom domain.' },
  { icon: '🪧', title: 'Front-desk poster', body: 'A branded, print-ready QR poster — logo, colors, one tap to print. Tape it up and let the wall do the selling.' },
  { icon: '🧳', title: 'Train from anywhere', body: 'Coaching a client on the road? Text them a link or QR — they open it on their phone, no app, no login.' },
];

export const PRO_STEPS = [
  { n: '1', title: 'Create your gym', body: 'Sign up and claim your URL — liveelevatedpro.app/g/yourgym. Free to start.' },
  { n: '2', title: 'Brand it', body: 'Paste your website — logo, colors and name land on your app instantly. Tweak anything.' },
  { n: '3', title: 'Build & share', body: 'Generate a workout from your library, send it by link, QR, or straight to SyncroFit.' },
  { n: '4', title: 'Embed & print', body: 'Drop a button or QR on your website, and print a poster for the front desk.' },
];

export const PRO_SEGMENTS = [
  { icon: '🧑‍🏫', title: 'Personal trainers', body: 'Give every client a branded plan they can run anywhere.' },
  { icon: '🏢', title: 'Boutique gyms', body: 'Your members train your way, on your brand.' },
  { icon: '💻', title: 'Online coaches', body: 'Send workouts by link or QR — no in-person needed.' },
  { icon: '🤸', title: 'Studios', body: 'One library, your names, your look.' },
];

export const PRO_HOW_IT_WORKS = [
  {
    n: '1',
    src: '/marketing/pro-build-send.jpg',
    alt: 'A trainer at a laptop building a leg-day workout in the Live Elevated app, phone in hand sending it to a client.',
    title: 'Build & send',
    body: 'Assemble sets, reps, and exercises from your library — then send it as a link, a QR, or straight to SyncroFit.',
  },
  {
    n: '2',
    src: '/marketing/pro-qr-scan.jpg',
    alt: 'A gym member scanning a QR poster at the entrance, the workout opening in the Live Elevated app on his phone.',
    title: 'Scan & go',
    body: 'A QR poster at the door, a text link, or a SyncroFit push — however it arrives, it opens on their own phone.',
  },
  {
    n: '3',
    src: '/marketing/pro-train-remote.jpg',
    alt: 'A woman training alone in a home gym, her phone propped up showing a live rep-and-set counter in the Live Elevated app.',
    title: 'Train anywhere',
    body: 'No app to install for them, no coach in the room — they follow the plan on their own time, wherever they train.',
  },
];

export const PRO_FAQ = [
  { q: 'Do my clients need to download anything or sign up?', a: 'No. Clients open a workout from a link or QR code — no account, no login. To run the timer, they use the free SyncroFit app.' },
  { q: 'Do I need to be technical?', a: "Not at all. Paste your website, we grab your branding, and you're sharing workouts within minutes." },
  { q: 'Can I add my own exercises and equipment?', a: "Yes — add custom exercises, rename library exercises to your gym's language, and register your own equipment (we dedupe so the list stays clean)." },
  { q: 'What is the SyncroFit part?', a: 'SyncroFit is the interval timer your workouts run on. Send a workout in one tap; it reports back when a client imports or finishes it, so you see real engagement.' },
  { q: 'Can I use my own domain?', a: 'You start at liveelevatedpro.app/g/yourgym for free. Custom domains come with Pro.' },
  { q: 'Is it really free?', a: 'Yes — the core platform is free to start. Pro adds custom domains, client analytics, and more coaches.' },
];
