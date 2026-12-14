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
         21: 'Al-Anbiya', 25: 'Al-Furqan', 28: 'Al-Qasas', 59: 'Al-Hashr', 66: 'At-Tahrim', 10: 'Yunus', 23: 'Al-Mu’minun',
         37: 'As-Saffat', 46: 'Al-Ahqaf', 54: 'Al-Qamar', 71: 'Nuh'}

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
    'q2-286': ([('2:286', 12, 44)], 'Our Lord, do not impose blame upon us if we have forgotten or erred. Our Lord, and lay not upon us a burden like that which You laid upon those before us. Our Lord, and burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us. You are our protector.', None),
    'q2-250': ([('2:250', 5, 10)], 'Our Lord, pour upon us patience and plant firmly our feet', 'The believers with Talut'),
    'q3-16': ([('3:16', 2, 10)], 'Our Lord, indeed we have believed, so forgive us our sins and protect us from the punishment of the Fire', None),
    'q3-147': ([('3:147', 6, 14)], 'Our Lord, forgive us our sins and the excess [committed] in our affairs and plant firmly our feet', None),
    'q3-173': ([('3:173', 13, 16)], 'Sufficient for us is Allāh, and [He is] the best Disposer of affairs.', 'The Companions of the Prophet ﷺ'),
    'q3-193': ([('3:193', 10, 19)], 'Our Lord, so forgive us our sins and remove from us our misdeeds and cause us to die among the righteous.', None),
    'q7-126': ([('7:126', 10, 15)], 'Our Lord, pour upon us patience and let us die as Muslims [in submission to You].', 'The magicians who believed in Musa'),
    'q10-85': ([('10:85', 4, 9), ('10:86', 0, 4)], 'Our Lord, make us not [objects of] trial for the wrongdoing people And save us by Your mercy from the disbelieving people.', 'The people of Musa'),
    'q21-89': ([('21:89', 4, 10)], 'My Lord, do not leave me alone [with no heir], while You are the best of inheritors.', 'Zakariya'),
    'q23-97': ([('23:97', 1, 6), ('23:98', 0, 4)], 'My Lord, I seek refuge in You from the incitements of the devils, And I seek refuge in You, my Lord, lest they be present with me.', None),
    'q23-118': ([('23:118', 1, 6)], 'My Lord, forgive and have mercy, and You are the best of the merciful.', None),
    'q37-100': ([('37:100', 0, 4)], 'My Lord, grant me [a child] from among the righteous.', 'Ibrahim'),
    'q46-15': ([('46:15', 21, 44)], 'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to work righteousness of which You will approve and make righteous for me my offspring. Indeed, I have repented to You, and indeed, I am of the Muslims.', None),
    'q54-10': ([('54:10', 2, 4)], 'Indeed, I am overpowered, so help.', 'Nuh'),
    'q66-8': ([('66:8', 34, 44)], 'Our Lord, perfect for us our light and forgive us. Indeed, You are over all things competent.', 'The believers on the Day of Judgement'),
    'q71-28': ([('71:28', 0, 9)], 'My Lord, forgive me and my parents and whoever enters my house a believer and the believing men and believing women.', 'Nuh'),
}
# Short citation shown on the card (the full reference stays in 'ref')
SHORT = {'h121': 'Sahih al-Bukhari 6363', 'h123': 'Ahmad, Ibn Hibban 970 · graded good', 'h136': 'At-Tirmidhi 3563 · graded good',
         'h139': 'Ibn Hibban 974 · authentic', 'h146': 'Sahih al-Bukhari 3371', 'h148': 'Abu Dawud 3106, At-Tirmidhi 2083',
         'h154': 'Sahih Muslim 918', 'h156': 'Sahih Muslim 963', 'h157': 'Abu Dawud 3201, Ibn Majah 1498', 'h159': 'Al-Hakim · authentic',
         'h164': 'Abu Dawud 3221 · authentic', 'h177': 'Ibn Majah · sound chain', 'h190': 'Abu Dawud 2130, At-Tirmidhi 1091',
         'h212': 'At-Tirmidhi 3443, Ahmad', 'h213': 'At-Tirmidhi 3444 · graded good',
         'h84': 'Ibn Majah 3871, Abu Dawud · authentic', 'h88': 'Al-Hakim, An-Nasa’i · authentic', 'h116': 'Abu Dawud, At-Tirmidhi · authentic',
         'h120': 'Ahmad 3712, Ibn Hibban 972 · graded good', 'h122': 'Al-Bukhari and Muslim', 'h147': 'Sahih al-Bukhari',
         'h182': 'Sahih Muslim', 'h216': 'Sahih Muslim'}
# Where the words come from, shown behind the card's Context button. Checked in Qaf (see docs/dua-source-check.md).
CONTEXT = {
    'h177': 'These are the words of the Companion Abdullah ibn Amr at his iftar. The Prophet ﷺ said that the fasting person has a dua at iftar that is not turned away.',
    'h164': 'After a burial the Prophet ﷺ said: “Ask forgiveness for your brother and ask that he be made firm, for he is being questioned now.” These words carry out that instruction.',
    'h146': 'The Prophet ﷺ said this over his grandsons, al-Hasan and al-Husayn.',
    'h88': 'The Prophet ﷺ taught this to his daughter Fatimah, to say morning and evening.',
    'h116': 'The Prophet ﷺ taught this to his grandson al-Hasan, to say in the witr prayer.',
    'h147': 'The Prophet ﷺ said this when he visited someone who was ill.',
    'h182': 'The Prophet ﷺ said this for his host after eating at their home.',
}
# Corrected references (the dataset's text has a typo)
REF = {'h146': 'Al-Bukhari 3371'}
# Vowel typos in the dataset's Arabic, corrected to the wording in the hadith books (checked in Qaf)
VOWEL = {'h88': ('بِـرَحْمَـتِكِ', 'بِـرَحْمَـتِكَ')}
# id: Hisn al-Muslim row index (0-based in the dataset)
HADITH = {'h84': 84, 'h88': 88, 'h116': 116, 'h120': 120, 'h122': 122, 'h147': 147, 'h182': 182, 'h216': 216, 'h121': 121, 'h123': 123, 'h136': 136, 'h139': 139, 'h146': 146, 'h148': 148, 'h154': 154,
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
                    'ref': REF.get(did) or re.sub(r'\s+', ' ', ref).strip().rstrip('.'), 'source': 'Hisn al-Muslim ' + r['reference'].split()[-1],
                    'chapter': r['title'].replace('Chapter: ', ''), 'cite': 'Hisn al-Muslim, via sunnah.com'}
        if did in CONTEXT: out[did]['context'] = CONTEXT[did]
        if did in VOWEL:
            a, b = VOWEL[did]
            if a not in out[did]['arabic']: sys.exit(f'{did}: expected typo not found')
            out[did]['arabic'] = out[did]['arabic'].replace(a, b)
    return out

if __name__ == '__main__':
    QF = qf_token()
    print('Quran Foundation API:', QF[3] if QF else 'no token (using the public Quran.com API)')
    lib = {**quran(), **hadith()}
    json.dump({'about': __doc__.split('\n\n')[1].strip(), 'duas': lib}, open(OUT, 'w'), ensure_ascii=False, indent=1)
    print(len(lib), 'duas ->', os.path.relpath(OUT), '| verses from Quran Foundation API:', USED['qf'], '| from public Quran.com API:', USED['public'])
