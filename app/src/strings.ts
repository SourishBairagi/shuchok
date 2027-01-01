import type { Band } from './model/score';
import type { Lang, Text } from './questions';

export type Role = 'parent' | 'guardian' | 'teacher';
export const ROLES: { id: Role; icon: string; label: Text }[] = [
  { id: 'parent', icon: 'human-male-female-child', label: { bn: 'অভিভাবক (মা/বাবা)', en: 'Parent' } },
  { id: 'guardian', icon: 'account-heart-outline', label: { bn: 'রক্ষক / পরিচর্যাকারী', en: 'Guardian / caregiver' } },
  { id: 'teacher', icon: 'human-male-board', label: { bn: 'শিক্ষক', en: 'Teacher' } },
];

/** Digits in the chosen language, e.g. 13 -> ১৩ */
export const num = (n: number, lang: Lang) =>
  lang === 'en' ? String(n) : String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

// NOTE: everything here except the questions is new wording and needs review by
// a Bengali speaker and the project supervisors before real families use the app.
export const T = {
  tagline: { bn: 'শিশুর মনোযোগ ও আচরণের প্রাথমিক যাচাই', en: "An early check of a child's attention and behaviour" },
  start: { bn: 'শুরু করুন', en: 'Start' },
  prototype: { bn: 'গবেষণার প্রোটোটাইপ · এটি রোগ নির্ণয় করে না', en: 'Research prototype · Not a diagnosis' },
  back: { bn: 'পেছনে যান', en: 'Go back' },
  seeResult: { bn: 'ফলাফল দেখুন', en: 'See result' },
  consentTitle: { bn: 'শুরু করার আগে', en: 'Before you start' },
  consentAgree: { bn: 'আমি বুঝেছি এবং সম্মত', en: 'I understand and agree' },
  roleTitle: { bn: 'আপনি শিশুটির কে?', en: 'Who are you to the child?' },
  ageTitle: { bn: 'শিশুর বয়স কত?', en: 'How old is the child?' },
  ageNote: {
    bn: 'এই যাচাই শুধু ৪ থেকে ১৭ বছর বয়সী শিশুদের জন্য। বয়স ফলাফলে প্রভাব ফেলে না।',
    en: 'This check is only for children aged 4 to 17. Age does not change the result.',
  },
  lastSixMonths: { bn: 'গত ৬ মাসের কথা ভেবে উত্তর দিন', en: 'Think about the last 6 months' },
  nextSteps: { bn: 'এখন কী করবেন', en: 'What to do next' },
  notDiagnosisTitle: { bn: 'এটি রোগ নির্ণয় নয়', en: 'This is not a diagnosis' },
  notDiagnosis: {
    bn: 'এই ফলাফল ১১০ জন শিশুর একটি ছোট গবেষণার উপর ভিত্তি করে তৈরি এবং ভুল হতে পারে, বিশেষ করে মেয়েদের ক্ষেত্রে। শুধু একজন যোগ্য চিকিৎসক ADHD নির্ণয় করতে পারেন।',
    en: 'This result is based on a small study of 110 children and can be wrong, especially for girls. Only a qualified doctor can diagnose ADHD.',
  },
  restart: { bn: 'আবার শুরু করুন', en: 'Start again' },
} satisfies Record<string, Text>;

export const CONSENT: { icon: string; text: Text }[] = [
  { icon: 'stethoscope', text: { bn: 'এটি শুধু প্রাথমিক যাচাই। এটি ADHD নির্ণয় করে না।', en: 'This is only an early check. It does not diagnose ADHD.' } },
  { icon: 'cellphone-lock', text: { bn: 'আপনার উত্তর এই ফোনেই থাকে। কিছু সংরক্ষণ বা পাঠানো হয় না।', en: 'Your answers stay on this phone. Nothing is saved or sent.' } },
  { icon: 'account-check-outline', text: { bn: 'শিশুটিকে ভালোভাবে চেনেন এমন প্রাপ্তবয়স্ক ব্যক্তি উত্তর দেবেন।', en: 'An adult who knows the child well should answer.' } },
  { icon: 'clock-outline', text: { bn: 'মোট ১৩টি প্রশ্ন। যেকোনো সময় বন্ধ করতে পারেন।', en: 'There are 13 questions. You can stop at any time.' } },
];

export const BAND_SHORT: Record<Band, Text> = {
  low: { bn: 'কম', en: 'Low' },
  moderate: { bn: 'মাঝারি', en: 'Moderate' },
  high: { bn: 'বেশি', en: 'High' },
};

type Result = { title: Text; body: Text; steps: Text[] };
export const RESULTS: Record<Band, Result> = {
  low: {
    title: { bn: 'কম ঝুঁকি', en: 'Low risk' },
    body: {
      bn: 'উত্তরগুলো গবেষণায় ADHD নেই এমন শিশুদের সাথে বেশি মেলে।',
      en: 'These answers are closer to those of children without ADHD in our study.',
    },
    steps: [
      { bn: 'শিশুর আচরণ ও পড়াশোনার দিকে খেয়াল রাখুন।', en: "Keep an eye on the child's behaviour and studies." },
      { bn: 'তবুও চিন্তা থাকলে শিশু বিশেষজ্ঞের সাথে কথা বলুন।', en: 'If you are still worried, talk to a paediatrician.' },
    ],
  },
  moderate: {
    title: { bn: 'মাঝারি ঝুঁকি', en: 'Moderate risk' },
    body: {
      bn: 'কিছু উত্তর ADHD আছে এমন শিশুদের সাথে মেলে। ADHD নেই এমন অনেক শিশুরও এই ফল আসে।',
      en: 'Some answers are similar to those of children with ADHD. Many children without ADHD also get this result.',
    },
    steps: [
      { bn: 'কখন ও কোথায় এমন আচরণ হয়, কয়েক সপ্তাহ লিখে রাখুন।', en: 'For a few weeks, note when and where the behaviour happens.' },
      { bn: 'শিশু বিশেষজ্ঞ বা শিশু মনোবিজ্ঞানীর সাথে কথা বলার কথা ভাবুন।', en: 'Consider talking to a paediatrician or child psychologist.' },
    ],
  },
  high: {
    title: { bn: 'বেশি ঝুঁকি', en: 'High risk' },
    body: {
      bn: 'উত্তরগুলো ADHD আছে এমন শিশুদের সাথে অনেকটা মেলে। এর মানে এই নয় যে শিশুটির ADHD আছে।',
      en: 'These answers are very similar to those of children with ADHD. This does not mean the child has ADHD.',
    },
    steps: [
      { bn: 'শিশু বিশেষজ্ঞ, শিশু মনোবিজ্ঞানী বা শিশু মনোরোগ বিশেষজ্ঞের সাথে দেখা করুন।', en: 'See a paediatrician, child psychologist or child psychiatrist for a proper assessment.' },
      { bn: 'শিশুকে দোষ দেবেন না বা শাস্তি দেবেন না। সঠিক সহায়তায় শিশুরা ভালো করে।', en: 'Do not blame or punish the child. Children do well with the right support.' },
    ],
  },
};
/** Teachers should involve the family rather than act alone. */
export const TEACHER_STEP: Text = {
  bn: 'ফলাফলটি গোপন রাখুন এবং শুধু শিশুর অভিভাবকের সাথে আলোচনা করুন।',
  en: "Keep this private and discuss it only with the child's parents or guardian.",
};
