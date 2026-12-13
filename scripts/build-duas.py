#!/usr/bin/env python3
"""Builds src/data/authentic.json: the only duas Tazki offers.

Every dua comes from one of two sources, fetched here and checked word for word:
  - The Quran, from the Quran Foundation's Quran.com API (standard Imla’i script, Sahih International translation).
  - Hisn al-Muslim (Fortress of the Muslim) by Sa'id al-Qahtani, from the M-AI-C/hisnulmuslim dataset
    (text and references as published on sunnah.com).
Nothing is written or reworded by Tazki. Quran duas use only the words of the supplication itself,
taken as an exact word range of the verse; the English is an exact part of the published translation.

Run: python3 scripts/build-duas.py
"""
import json, re, subprocess, sys, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'authentic.json')
QAPI = 'https://api.quran.com/api/v4/verses/by_key/{}?translations=20&words=true&word_fields=text_imlaei&fields=text_imlaei'
HISN = 'https://datasets-server.huggingface.co/rows?dataset=M-AI-C/hisnulmuslim&config=default&split=train&offset={}&length=100'
SURAH = {2: 'Al-Baqarah', 3: 'Al Imran', 7: 'Al-A‘raf', 12: 'Yusuf', 14: 'Ibrahim', 17: 'Al-Isra', 18: 'Al-Kahf', 20: 'Ta-Ha',
         21: 'Al-Anbiya', 25: 'Al-Furqan', 28: 'Al-Qasas', 59: 'Al-Hashr', 66: 'At-Tahrim'}

def env():
    f = os.path.join(os.path.dirname(__file__), '..', '.env')
    return dict(l.strip().split('=', 1) for l in open(f) if '=' in l and not l.startswith('#')) if os.path.exists(f) else {}

def qf_token():
    # The official Quran Foundation Content API: production keys if present, otherwise pre-live.
    e = env()
    for cid, sec, auth, api in ((e.get('QF_PROD_CLIENT_ID'), e.get('QF_PROD_CLIENT_SECRET'), 'https://oauth2.quran.foundation', 'https://apis.quran.foundation'),
                                (e.get('QF_CLIENT_ID'), e.get('QF_CLIENT_SECRET'), 'https://prelive-oauth2.quran.foundation', 'https://apis-prelive.quran.foundation')):
        if not (cid and sec): continue
        r = subprocess.run(['curl', '-s', '-u', f'{cid}:{sec}', '--data-urlencode', 'grant_type=client_credentials',
                            '--data-urlencode', 'scope=content.quran.read content.translations.read', auth + '/oauth2/token'], capture_output=True, text=True)
        tok = json.loads(r.stdout or '{}').get('access_token')
        if tok: return (tok, cid, api + '/content/api/v4', 'production' if 'apis.quran' in api else 'pre-live')
    return None

QF = None

USED = {'qf': 0, 'public': 0}

def get(url):
    # Quran verses: the official Quran Foundation API first; the public Quran.com API when pre-live lacks the verse.
    if QF and 'api.quran.com' in url:
        r = subprocess.run(['curl', '-s', '-H', f'x-auth-token: {QF[0]}', '-H', f'x-client-id: {QF[1]}',
                            url.replace('https://api.quran.com/api/v4', QF[2])], capture_output=True)
        try:
            v = json.loads(r.stdout).get('verse') or {}
            if v.get('words') and v.get('translations'): USED['qf'] += 1; return {'verse': v}
        except ValueError: pass
    if 'api.quran.com' in url: USED['public'] += 1
    return json.loads(subprocess.run(['curl', '-sf', '-A', 'tazki-build', url], capture_output=True, check=True).stdout)

# id: (parts [(verse key, first word, last word)], English (must appear in the translation), who said it)
QURAN = {
    'q2-201': ([('2:201', 3, 13)], 'Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.', None),
    'q2-127': ([('2:127', 7, 13)], 'Our Lord, accept [this] from us. Indeed, You are the Hearing, the Knowing.', 'Ibrahim and Isma‘il'),
    'q3-8': ([('3:8', 0, 14)], 'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.', None),
    'q3-38': ([('3:38', 5, 14)], 'My Lord, grant me from Yourself a good offspring. Indeed, You are the Hearer of supplication.', 'Zakariya'),
    'q7-23': ([('7:23', 1, 11)], 'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.', 'Adam and Hawwa'),
    'q12-101': ([('12:101', 17, 20)], 'Cause me to die a Muslim and join me with the righteous.', 'Yusuf'),
    'q14-40': ([('14:40', 0, 8)], 'My Lord, make me an establisher of prayer, and [many] from my descendants. Our Lord, and accept my supplication.', 'Ibrahim'),
    'q14-41': ([('14:41', 0, 7)], 'Our Lord, forgive me and my parents and the believers the Day the account is established.', 'Ibrahim'),
    'q17-24': ([('17:24', 7, 11)], 'My Lord, have mercy upon them as they brought me up [when I was] small.', None),
    'q18-10': ([('18:10', 6, 15)], 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.', 'The youths of the cave'),
    'q20-25': ([('20:25', 1, 4), ('20:26', 0, 2), ('20:27', 0, 3), ('20:28', 0, 1)],
               'My Lord, expand [i.e., relax] for me my breast [with assurance] And ease for me my task And untie the knot from my tongue That they may understand my speech.', 'Musa'),
    'q20-114': ([('20:114', 14, 16)], 'My Lord, increase me in knowledge.', None),
    'q21-83': ([('21:83', 4, 9)], 'Indeed, adversity has touched me, and You are the most merciful of the merciful.', 'Ayyub'),
    'q21-87': ([('21:87', 14, 22)], 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.', 'Yunus'),
    'q25-74': ([('25:74', 2, 12)], 'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us a leader [i.e., example] for the righteous.', None),
    'q28-24': ([('28:24', 7, 14)], 'My Lord, indeed I am, for whatever good You would send down to me, in need.', 'Musa'),
    'q59-10': ([('59:10', 5, 22)], 'Our Lord, forgive us and our brothers who preceded us in faith and put not in our hearts [any] resentment toward those who have believed. Our Lord, indeed You are Kind and Merciful.', None),
    'q66-11': ([('66:11', 9, 15)], 'My Lord, build for me near You a house in Paradise', 'The wife of Pharaoh'),
}
# Short citation shown on the card (the full reference stays in 'ref')
SHORT = {'h121': 'Sahih al-Bukhari', 'h123': 'Abu Dawud · graded good', 'h136': 'At-Tirmidhi · graded good', 'h139': 'Ibn Hibban · authentic',
         'h146': 'Sahih al-Bukhari', 'h148': 'At-Tirmidhi, Abu Dawud', 'h154': 'Sahih Muslim', 'h156': 'Sahih Muslim',
         'h157': 'Ibn Majah, Ahmad', 'h159': 'Al-Hakim · authentic', 'h164': 'Abu Dawud, Al-Hakim · authentic', 'h177': 'Ibn Majah · graded good',
         'h190': 'Abu Dawud, Ibn Majah, At-Tirmidhi', 'h212': 'Ahmad, At-Tirmidhi', 'h213': 'At-Tirmidhi'}
# id: Hisn al-Muslim row index (0-based in the dataset)
HADITH = {'h121': 121, 'h123': 123, 'h136': 136, 'h139': 139, 'h146': 146, 'h148': 148, 'h154': 154,
          'h156': 156, 'h157': 157, 'h159': 159, 'h164': 164, 'h177': 177, 'h190': 190, 'h212': 212, 'h213': 213}

def plain(t): return re.sub(r'\s+', ' ', re.sub(r'<sup[^>]*>.*?</sup>', '', t)).strip()

def quran():
    out = {}
    cache = {}
    for did, (parts, en, by) in QURAN.items():
        ar, refs, trans = [], [], ''
        for key, a, b in parts:
            v = cache.get(key) or get(QAPI.format(key))['verse']; cache[key] = v
            words = [w['text_imlaei'] for w in v['words'] if w['char_type_name'] == 'word']
            ar.append(' '.join(words[a:b + 1]).replace('۞ ', ''))
            refs.append(key); trans += ' ' + plain(v['translations'][0]['text'])
        # every English phrase must be the published translation, word for word
        for piece in re.split(r'(?<=[.,]) (?=[A-Z])|(?<=\]) (?=[A-Z])', en):
            if piece.strip(' .') and piece.strip(' .') not in trans: sys.exit(f'{did}: English not found in translation: {piece!r}')
        s, first = int(refs[0].split(':')[0]), refs[0].split(':')[1]
        last = refs[-1].split(':')[1]
        ref = f'Quran {s}:{first}' + (f'–{last}' if last != first else '')
        out[did] = {'id': did, 'kind': 'quran', 'arabic': ' '.join(ar), 'english': en, 'by': by,
                    'ref': ref, 'short': f'Surah {SURAH[s]}, {ref[6:]}', 'source': f'Surah {SURAH[s]}', 'cite': 'Sahih International translation, via the Quran Foundation Content API' if QF else 'Sahih International translation, via Quran.com (Quran Foundation)'}
    return out

def hadith():
    rows = {}
    for o in (0, 100, 200):
        for r in get(HISN.format(o))['rows']: rows[r['row_idx']] = r['row']
    out = {}
    for did, i in HADITH.items():
        r = rows[i]
        body, _, ref = r['english'].partition('Reference:')
        blocks = [b.strip() for b in re.split(r'\n\s*\n', body.strip()) if b.strip()]
        translit, english = blocks[0], ' '.join(blocks[1:])
        if 'Prophet' in translit and len(blocks) > 2: translit, english = blocks[1], ' '.join(blocks[2:])
        english = re.sub(r'\s*\((Recite|Say)[^)]*\)', '', english)
        arabic = re.sub(r'\s+', ' ', r['arabic']).strip()
        arabic = re.sub(r'\s*\([^)]*\)\s*', ' ', arabic).strip(' .')   # drop notes such as (seven times)
        q = re.search(r'"\s*(.+?)\s*"', arabic)
        if q and arabic.startswith('كان'): arabic = q.group(1)      # keep only the words of the dua, not the narration
        ref = re.sub(r'^.*?"\s*(?=[A-Z][a-z]+ [A-Z]?[a-z]* ?\d)', '', ' '.join(ref.split())) if did == 'h164' else ref
        out[did] = {'id': did, 'kind': 'hadith', 'arabic': arabic, 'short': SHORT[did],
                    'translit': re.sub(r'\s+', ' ', translit), 'english': re.sub(r'\s+', ' ', english).strip(),
                    'ref': re.sub(r'\s+', ' ', ref).strip().rstrip('.'), 'source': 'Hisn al-Muslim ' + r['reference'].split()[-1],
                    'chapter': r['title'].replace('Chapter: ', ''), 'cite': 'Hisn al-Muslim, via sunnah.com'}
    return out

if __name__ == '__main__':
    QF = qf_token()
    print('Quran Foundation API:', QF[3] if QF else 'no token (using the public Quran.com API)')
    lib = {**quran(), **hadith()}
    json.dump({'about': __doc__.split('\n\n')[1].strip(), 'duas': lib}, open(OUT, 'w'), ensure_ascii=False, indent=1)
    print(len(lib), 'duas ->', os.path.relpath(OUT), '| verses from Quran Foundation API:', USED['qf'], '| from public Quran.com API:', USED['public'])
