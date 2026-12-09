// Keeps requests anonymous and kind. Duas are short and must not carry
// contact details or links. A first name is fine; numbers and handles are not.
const BLOCKED = [
  /https?:\/\//i, /www\./i, /\b[a-z0-9-]+\.(com|net|org|io|co|me|app|xyz|ly)\b/i,
  /[\w.+-]+@[\w-]+\.[\w.]+/, /(^|\s)@\w{2,}/, /(\d[\s-]?){7,}/,
  /\b(insta|instagram|snap|snapchat|whatsapp|telegram|tiktok|facebook|venmo|cashapp|paypal)\b/i,
];
const ROUGH = /\b(fuck|shit|bitch|bastard|cunt|dick|porn|sex|kill|nigg|fag|slut|whore)\w*/i;

export function checkDua(raw) {
  const text = String(raw || '').replace(/\s+/g, ' ').trim();
  if (text.length < 4) return { ok: false, reason: 'Write a few words for your dua.' };
  if (text.length > 180) return { ok: false, reason: 'Keep it under 180 characters.' };
  if (BLOCKED.some((r) => r.test(text)))
    return { ok: false, reason: 'Please keep it anonymous: no links, handles, emails or phone numbers.' };
  if (ROUGH.test(text)) return { ok: false, reason: 'Please keep the wording gentle.' };
  return { ok: true, text };
}

export function checkNote(raw) {
  const text = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (!text) return { ok: true, text: null };
  if (BLOCKED.some((r) => r.test(text)) || ROUGH.test(text)) return { ok: false, reason: 'Please keep the note anonymous and gentle.' };
  return { ok: true, text };
}
