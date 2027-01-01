// Wording is copied from the thesis survey form (Figures 3.3-3.4), because the
// model learned from answers to exactly these questions. Do not reword casually.
export type Lang = 'bn' | 'en';
export type Text = Record<Lang, string>;
export type Option = { value: number; label: Text };
export type Question = { id: string; text: Text; options: Option[] };

const FREQUENCY: Option[] = [
  { value: 0, label: { bn: 'কখনই না', en: 'Never' } },
  { value: 1, label: { bn: 'মাঝে মাঝে', en: 'Sometimes' } },
  { value: 2, label: { bn: 'প্রায়ই', en: 'Often' } },
  { value: 3, label: { bn: 'সবসময়', en: 'Always' } },
];
const YES_NO: Option[] = [
  { value: 2, label: { bn: 'হ্যাঁ', en: 'Yes' } },
  { value: 0, label: { bn: 'না', en: 'No' } },
  { value: 1, label: { bn: 'নিশ্চিত নই', en: 'Not sure' } },
];
const q = (id: string, bn: string, en: string, options = FREQUENCY): Question => ({
  id, text: { bn, en }, options,
});

export const QUESTIONS: Question[] = [
  q('focus', 'ক্লাসে মনোযোগ ধরে রাখতে কষ্ট হয় কি?', 'Is it hard to maintain focus during class?'),
  q('diverted', 'সহজেই অন্য কোনো বিষয় মনোযোগ সরিয়ে নেয় কি?', 'Is attention easily diverted to unrelated things?'),
  q('tasks_forgotten', 'টাস্ক বা হোমওয়ার্ক করতে গিয়ে মাঝপথে ভুলে যায় বা ছেড়ে দেয় কি?', 'Are tasks or homework often forgotten or abandoned midway?'),
  q('details', 'বিস্তারিত বিষয়গুলিতে মনোযোগ দেওয়া কঠিন হয় কি?', 'Is it hard to pay attention to details?'),
  q('sit_still', 'দীর্ঘ সময় চুপচাপ বসে থাকা কঠিন হয় কি?', 'Is it difficult to sit still for a long time?'),
  q('wait_turn', 'ক্রম বা অপেক্ষা করতে কষ্ট হয় কি?', 'Is waiting for a turn difficult?'),
  q('impulsive', 'বিনা চিন্তায় কাজ করা হয় কি?', 'Are actions often done without thinking?'),
  q('irritation', 'সহজেই বিরক্তি বা অস্থিরতা হয় কি?', 'Is there easy irritation or restlessness?'),
  q('fidgeting', 'চুপচাপ বসে থাকার সময় প্রায়ই অস্থিরতা বা নড়াচড়া হয় কি?', 'Is there frequent fidgeting or movement when sitting still is expected?'),
  q('social_difficulty', 'বন্ধুদের সাথে সহজে মিশতে সমস্যা হয় বা একাকীত্ব লাগে কি?', 'Is there difficulty socializing or feelings of loneliness?'),
  q('self_control', 'নিজেকে নিয়ন্ত্রণ করা কঠিন হয় কি?', 'Is there frequent loss of self-control?'),
  q('aggression', 'আগ্রাসন বা আবেগপ্রবণ আচরণের লক্ষণ দেখা গেছে কি?', 'Are there signs of aggression or emotional outbursts?'),
  q('study_focus', 'পড়াশোনায় মনোযোগ কম হওয়ার কারণে সমস্যা হয় কি?', 'Is studying affected due to lack of focus?', YES_NO),
];
