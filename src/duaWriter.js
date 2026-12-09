// The dua writer: who it is for and what they need become a well-worded dua.
// Wordings are plain English duas, not quotations. Sunnah duas come only from Hisn al-Muslim (data/duas.json).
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
// [key, label, server category, sunnah key, wordings]
export const NEED = [
  ['health', 'Health', 'health', 'health', [
    'Ya Allah, grant {O} a full and quick recovery, and reward {P} patience.',
    'Ya Allah, You are the Healer. Heal {O} completely and ease {P} pain.',
    'Ya Allah, remove the illness from {O}, give {O} strength, and return {O} to good health.']],
  ['longlife', 'Good health & long life', 'health', null, [
    'Ya Allah, grant {O} good health and a long life spent in Your obedience.',
    'Ya Allah, keep {O} healthy and strong, and let me serve {O} well.']],
  ['worry', 'Ease from worry', 'worry', 'worry', [
    'Ya Allah, give {O} peace and lift the worry from {P} heart.',
    'Ya Allah, ease what is weighing on {O} and open a way out for {O}.',
    'Ya Allah, comfort {O}, calm {P} heart, and make what comes next easy.']],
  ['forgiveness', 'Forgiveness', 'forgiveness', null, [
    'Ya Allah, forgive {O}, accept {P} repentance, and purify {P} heart.',
    'Ya Allah, forgive {O}, wipe away {P} mistakes, and bring {O} closer to You.']],
  ['iman', 'Stronger iman', 'guidance', 'guidance', [
    'Ya Allah, keep {O} close to You, strengthen {P} iman, and make prayer the coolness of {P} eyes.',
    'Ya Allah, make {O} among the righteous, and keep {P} heart firm on Your deen.']],
  ['guidance', 'Guidance', 'guidance', 'guidance', [
    'Ya Allah, guide {O} to what is best and keep {O} firm on Your path.',
    'Ya Allah, show {O} the right choice and put barakah in it.']],
  ['work', 'Rizq & work', 'work', 'work', [
    'Ya Allah, bless {O} with halal rizq and open the doors of good work.',
    'Ya Allah, provide for {O} from where it is least expected, and put barakah in {P} work.']],
  ['exams', 'Exams & study', 'work', 'work', [
    'Ya Allah, grant {O} success in {P} exams, and make them easy.',
    'Ya Allah, help {O} remember, open {P} mind, and bless {P} studies.']],
  ['protection', 'Protection', 'family', 'family', [
    'Ya Allah, protect {O} from every harm, and keep {O} in Your care.',
    'Ya Allah, guard {O} from evil, from the evil eye, and from bad company.']],
  ['friends', 'Good friends', 'guidance', null, [
    'Ya Allah, bless {O} with righteous friends who bring {O} closer to You.']],
  ['marriage', 'Marriage', 'marriage', 'marriage', [
    'Ya Allah, bless {O} with a righteous spouse and a home full of mercy.',
    'Ya Allah, make marriage easy for {O}, and bless it with love and mercy.']],
  ['love', 'Love in our marriage', 'marriage', null, [
    'Ya Allah, fill our marriage with love and mercy, and keep {O} close to my heart.',
    'Ya Allah, make {O} the coolness of my eyes, and unite us in Jannah.']],
  ['children', 'Children', 'family', null, [
    'Ya Allah, bless {O} with righteous children who are the coolness of {P} eyes.',
    'Ya Allah, grant {O} children, and make them a source of goodness.']],
  ['unity', 'Love & unity', 'family', null, [
    'Ya Allah, unite {O}, fill our home with love, and keep us together in this life and in Jannah.']],
  ['debt', 'Debt', 'debt', 'debt', [
    'Ya Allah, free {O} from debt and make {P} affairs easy.',
    'Ya Allah, provide for {O}, help {O} repay what is owed, and remove this burden.']],
  ['hajj', 'Hajj & Umrah', 'other', null, [
    'Ya Allah, invite {O} to Your House, and accept {P} Hajj.']],
  ['travel', 'Safe journey', 'travel', 'travel', [
    'Ya Allah, keep {O} safe on {P} journey and bring {O} home in good health.']],
  ['mercy', 'Mercy & light', 'deceased', 'deceased', [
    'Ya Allah, have mercy on {O}, fill {P} grave with light, and make it wide.',
    'Ya Allah, grant {O} peace, and make {P} grave a garden of Jannah.']],
  ['dforgive', 'Forgiveness', 'deceased', 'deceased', [
    'Ya Allah, forgive {O}, accept {P} good deeds, and overlook {P} mistakes.']],
  ['jannah', 'Jannah', 'deceased', 'deceased', [
    'Ya Allah, raise {O} to Jannat al-Firdaws, without account.',
    'Ya Allah, admit {O} to Jannah and make it {P} home forever.']],
  ['reunite', 'Reunite us', 'deceased', null, [
    'Ya Allah, reunite us with {O} in Jannat al-Firdaws.']],
  ['relief', 'Relief for the suffering', 'other', null, [
    'Ya Allah, relieve {O} who are suffering, protect the oppressed, and feed the hungry.']],
  ['ummahunity', 'Unity', 'guidance', null, [
    'Ya Allah, unite the hearts of {O}, and guide {O} to what pleases You.']],
  ['other', 'Something else', 'other', 'other', ['Ya Allah, ']],
];
// What each person is likely to need, most common first
export const NEEDS_FOR = {
  me: ['health', 'worry', 'forgiveness', 'iman', 'work', 'exams', 'marriage', 'children', 'debt', 'hajj', 'travel', 'other'],
  mother: ['health', 'longlife', 'forgiveness', 'worry', 'iman', 'hajj', 'travel', 'other'],
  father: ['health', 'longlife', 'forgiveness', 'worry', 'iman', 'work', 'hajj', 'travel', 'other'],
  son: ['guidance', 'exams', 'health', 'protection', 'friends', 'iman', 'work', 'marriage', 'other'],
  daughter: ['guidance', 'exams', 'health', 'protection', 'friends', 'iman', 'marriage', 'other'],
  husband: ['health', 'work', 'love', 'children', 'iman', 'worry', 'debt', 'hajj', 'travel', 'other'],
  wife: ['health', 'love', 'children', 'worry', 'iman', 'work', 'hajj', 'travel', 'other'],
  family: ['unity', 'health', 'protection', 'work', 'iman', 'worry', 'other'],
  friend: ['health', 'worry', 'exams', 'work', 'marriage', 'guidance', 'debt', 'travel', 'other'],
  passed: ['mercy', 'dforgive', 'jannah', 'reunite'],
  ummah: ['relief', 'ummahunity', 'forgiveness', 'guidance', 'other'],
};
export const OWN = ['health', 'worry', 'forgiveness', 'guidance', 'work', 'exams', 'marriage', 'children', 'debt', 'travel', 'jannah', 'other'];
export const ASK = { me: 'What do you need?', mother: 'What does she need?', daughter: 'What does she need?', wife: 'What does she need?',
  father: 'What does he need?', son: 'What does he need?', husband: 'What does he need?', family: 'What does your family need?',
  friend: 'What do they need?', passed: 'What do you wish for them?', ummah: 'What do you ask for the Ummah?' };
export const NAME_PH = { her: 'Her first name', his: 'His first name', their: 'Their first name' };

export const whoOf = (k) => WHO.find((w) => w[0] === k);
export const needOf = (k) => NEED.find((n) => n[0] === k);
export const needsFor = (who, own) => (own ? OWN : NEEDS_FOR[who]).map(needOf);

// The name appears once, at first mention; after that the right pronoun.
export function compose(who, need, variant, rawName) {
  const [, , o, p, canName, obj] = whoOf(who);
  const name = String(rawName || '').trim().replace(/[^\p{L}\s'-]/gu, '');
  let first = o;
  if (canName && name) first = who === 'passed' ? `${name}, who has passed away,` : `${o}, ${name},`;
  const list = needOf(need)[4];
  let used = false;
  let out = list[variant % list.length]
    .replace(/\{O\}/g, () => { const r = used ? obj : first; used = true; return r; })
    .replaceAll('{P}', p);
  if (who === 'ummah' || who === 'family') out = out.replace(/their heart\b/g, 'their hearts');
  return out.replace(/,([.,])/g, '$1').replace(/ ,/g, ',');
}

// Same rules as the server (server/moderate.js), checked while typing.
export const BLOCKED = [/https?:\/\//i, /www\./i, /\b[a-z0-9-]+\.(com|net|org|io|co|me|app|xyz|ly)\b/i, /[\w.+-]+@[\w-]+\.[\w.]+/, /(^|\s)@\w{2,}/, /(\d[\s-]?){7,}/,
  /\b(insta|instagram|snap|snapchat|whatsapp|telegram|tiktok|facebook|venmo|cashapp|paypal)\b/i];
