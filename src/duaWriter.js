// The dua picker: who it is for and what they need lead to an authentic dua.
// Only Quran (via Quran.com / Quran Foundation) and Hisn al-Muslim (via sunnah.com), built by scripts/build-duas.py.
import LIB from './data/authentic.json';
// WHO rows: [key, label, object, possessive, can carry a name, object pronoun]
export const WHO = [
  ['me', 'Me', 'me', 'my', false, 'me'], ['mother', 'My mother', 'my mother', 'her', true, 'her'], ['father', 'My father', 'my father', 'his', true, 'him'],
  ['son', 'My son', 'my son', 'his', true, 'him'], ['daughter', 'My daughter', 'my daughter', 'her', true, 'her'], ['husband', 'My husband', 'my husband', 'his', true, 'him'],
  ['wife', 'My wife', 'my wife', 'her', true, 'her'], ['family', 'My family', 'my family', 'their', false, 'them'], ['friend', 'A friend', 'my friend', 'their', true, 'them'],
  ['passed', 'Someone who passed', 'my loved one', 'their', true, 'them'], ['ummah', 'All Muslims', 'all the Muslims', 'their', false, 'them'],
];
export const IC = {
  health: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v5M9.5 11.5h5"/>',
  worry: '<path d="M4 15c3 0 3-4 6-4s3 4 6 4 3-3 4-3"/><path d="M4 19h16"/>',
  forgiveness: '<path d="M12 3l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 15.2 7 18l1.2-5.6L4 8.6 9.6 8z"/>',
  guidance: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5h6v2"/>',
  exams: '<path d="M4 6.5l8-3 8 3-8 3z"/><path d="M7 8v5c2.8 2 7.2 2 10 0V8"/>',
  marriage: '<circle cx="9" cy="14" r="4.5"/><circle cx="15" cy="14" r="4.5"/><path d="M10 5l2-2 2 2"/>',
  children: '<circle cx="12" cy="7" r="3"/><path d="M6 20c.5-4 3-6 6-6s5.5 2 6 6"/>',
  debt: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9c-.6-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2.1-1.1 2-2.5 2c-1.1 0-2-.5-2.6-1.5M12 6v1.5M12 16.5V18"/>',
  travel: '<path d="M3 13l18-7-7 18-2.5-8z"/>',
  jannah: '<path d="M4 20h16M6 20v-7a6 6 0 0 1 12 0v7"/><path d="M12 7V4"/>',
  longlife: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 8 4.5 8 8.5s-8 4-8 8.5M16 3.5c0 4.5-8 4.5-8 8.5s8 4 8 8.5"/>',
  iman: '<path d="M18 14.5A7.5 7.5 0 1 1 9.5 4a6 6 0 0 0 8.5 10.5z"/>',
  protection: '<path d="M12 3.5l7 2.5v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/>',
  friends: '<circle cx="8.5" cy="8.5" r="2.8"/><circle cx="15.5" cy="8.5" r="2.8"/><path d="M3.5 19c.5-3 2.5-4.5 5-4.5s4.5 1.5 5 4.5M10.5 19c.5-3 2.5-4.5 5-4.5s4.5 1.5 5 4.5"/>',
  love: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  unity: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M12 17s-3-1.8-3-4a1.5 1.5 0 0 1 3-.8 1.5 1.5 0 0 1 3 .8c0 2.2-3 4-3 4z"/>',
  hajj: '<path d="M4 8l8-3.5L20 8v9l-8 3.5L4 17z"/><path d="M4 8l8 3.5L20 8M12 11.5v9M4 11.5l8 3.5 8-3.5"/>',
  mercy: '<path d="M12 3c2 3 4 4.5 4 8a4 4 0 0 1-8 0c0-3.5 2-5 4-8z"/><path d="M8 20h8"/>',
  dforgive: '<path d="M12 3l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 15.2 7 18l1.2-5.6L4 8.6 9.6 8z"/>',
  reunite: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
  relief: '<path d="M4 15c2.5-1 5-1 8 1s5.5 2 8 1M6 11c1.5-3.5 4-5.5 6-5.5s4.5 2 6 5.5"/>',
  ummahunity: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
  other: '<circle cx="12" cy="12" r="1"/><circle cx="7" cy="12" r="1"/><circle cx="17" cy="12" r="1"/>',
};
// [key, label, server category, authentic duas (ids in data/authentic.json), most fitting first]
// Tazki offers only authentic duas: words of the Quran, or duas of the Prophet ﷺ from Hisn al-Muslim. Nothing is reworded.
export const NEED = [
  ['health', 'Health', 'health', ['h148', 'h84', 'h147', 'q21-83']],
  ['longlife', 'Mercy for my parents', 'health', ['q17-24', 'q14-41', 'q71-28', 'q46-15']],
  ['worry', 'Ease from worry', 'worry', ['h123', 'h120', 'h121', 'q21-87', 'h122', 'h88', 'h139']],
  ['forgiveness', 'Forgiveness', 'forgiveness', ['h177', 'q7-23', 'q23-118', 'q3-16', 'q3-193', 'q2-286', 'q14-41']],
  ['iman', 'Stronger iman', 'guidance', ['q3-8', 'q14-40', 'q3-147', 'h116']],
  ['guidance', 'Guidance', 'guidance', ['q18-10', 'h116', 'q20-25', 'q3-8']],
  ['work', 'Rizq & work', 'work', ['q28-24', 'h136', 'h182']],
  ['exams', 'Exams & study', 'work', ['q20-114', 'q20-25']],
  ['protection', 'Protection', 'family', ['h146', 'h216', 'h84', 'q23-97', 'q2-201']],
  ['friends', 'Good company', 'guidance', ['q12-101']],
  ['marriage', 'Marriage', 'marriage', ['q25-74', 'q28-24', 'h190']],
  ['love', 'Love in our marriage', 'marriage', ['q25-74']],
  ['children', 'Children', 'family', ['q3-38', 'q37-100', 'q21-89', 'q46-15', 'q25-74']],
  ['unity', 'Love & unity', 'family', ['q25-74', 'q59-10']],
  ['debt', 'Debt', 'debt', ['h136', 'h121', 'h88']],
  ['hajj', 'Hajj & Umrah', 'other', ['q2-127']],
  ['travel', 'Safe journey', 'travel', ['h212', 'h213']],
  ['calamity', 'A hardship', 'worry', ['h154', 'q7-126', 'q2-250', 'q3-173', 'h122', 'q54-10', 'h139']],
  ['mercy', 'Mercy & forgiveness', 'deceased', ['h164', 'h159', 'h156']],
  ['reunite', 'All who passed', 'deceased', ['q59-10', 'h157']],
  ['jannah', 'Jannah', 'other', ['q66-11', 'q66-8', 'q3-193', 'q2-201']],
  ['relief', 'Relief for the suffering', 'other', ['q10-85', 'h157', 'q2-201']],
  ['ummahunity', 'Unity', 'guidance', ['q59-10', 'q71-28', 'q14-41']],
  ['other', 'Good in this life and the next', 'other', ['q2-201', 'h84']],
];
// What each person is likely to need, most common first
export const NEEDS_FOR = {
  me: ['health', 'worry', 'forgiveness', 'iman', 'guidance', 'work', 'exams', 'marriage', 'children', 'debt', 'calamity', 'hajj', 'travel', 'jannah', 'other'],
  mother: ['longlife', 'health', 'forgiveness', 'worry', 'iman', 'travel', 'other'],
  father: ['longlife', 'health', 'forgiveness', 'worry', 'iman', 'work', 'travel', 'other'],
  son: ['guidance', 'exams', 'health', 'protection', 'friends', 'iman', 'work', 'marriage', 'other'],
  daughter: ['guidance', 'exams', 'health', 'protection', 'friends', 'iman', 'marriage', 'other'],
  husband: ['health', 'work', 'love', 'children', 'iman', 'worry', 'debt', 'travel', 'other'],
  wife: ['health', 'love', 'children', 'worry', 'iman', 'work', 'travel', 'other'],
  family: ['unity', 'health', 'protection', 'work', 'iman', 'worry', 'other'],
  friend: ['health', 'worry', 'exams', 'work', 'marriage', 'guidance', 'debt', 'travel', 'calamity', 'other'],
  passed: ['mercy', 'reunite'],
  ummah: ['relief', 'ummahunity', 'forgiveness', 'other'],
};
export const ASK = { me: 'What do you need?', mother: 'What does she need?', daughter: 'What does she need?', wife: 'What does she need?',
  father: 'What does he need?', son: 'What does he need?', husband: 'What does he need?', family: 'What does your family need?',
  friend: 'What do they need?', passed: 'What do you wish for them?', ummah: 'What do you ask for the Ummah?' };
export const NAME_PH = { her: 'Her first name', his: 'His first name', their: 'Their first name' };

export const whoOf = (k) => WHO.find((w) => w[0] === k);
export const needOf = (k) => NEED.find((n) => n[0] === k);
export const needsFor = (who) => NEEDS_FOR[who].map(needOf);

export const DUA = LIB.duas;
// The authentic duas for a need, and the one shown for a given turn of "Next dua".
export const duasFor = (need) => needOf(need)[3].map((k) => DUA[k]);
export const pickDua = (need, variant) => { const l = duasFor(need); return l[variant % l.length]; };
// Who it is for, shown above the dua (the dua itself is never changed).
export function intention(who, rawName) {
  const [, , o, , canName] = whoOf(who);
  const name = String(rawName || '').trim().replace(/[^\p{L}\s'-]/gu, '').slice(0, 24);
  if (who === 'me') return 'For me';
  return 'For ' + o + (canName && name ? `, ${name}` : '');
}
// Find the library dua behind a stored text (older duas and sample data may not have one).
const BY_TEXT = Object.fromEntries(Object.values(LIB.duas).map((d) => [d.english, d]));
export const duaOfText = (t) => BY_TEXT[String(t || '').replace(/^For [^:]{1,60}:\s*/, '').trim()] || null;

// Same rules as the server (server/moderate.js), checked while typing.
export const BLOCKED = [/https?:\/\//i, /www\./i, /\b[a-z0-9-]+\.(com|net|org|io|co|me|app|xyz|ly)\b/i, /[\w.+-]+@[\w-]+\.[\w.]+/, /(^|\s)@\w{2,}/, /(\d[\s-]?){7,}/,
  /\b(insta|instagram|snap|snapchat|whatsapp|telegram|tiktok|facebook|venmo|cashapp|paypal)\b/i];
