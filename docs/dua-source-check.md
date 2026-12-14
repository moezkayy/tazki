# Tazki dua source check (Qaf, 14 Dec 2026)

Every dua in `src/data/authentic.json` was checked against the classical hadith books in Qaf.

- **Quran duas (18):** already checked word for word against the Quran Foundation API by `scripts/build-duas.py`. No Qaf check needed.
- **Hadith duas (15):** each one searched in Qaf by its Arabic text. All 15 were found in the books named, with the same wording and an acceptable grading.

## Two that needed context (now shown behind a Context button)

### h177, the iftar dua: a Companion's dua, not the Prophet's ﷺ
*"O Allah, I ask You by Your mercy, which encompasses all things, that You forgive me."*

- The Prophet ﷺ said: "The fasting person has, at the time of breaking the fast, a dua that is not rejected" (Ibn Majah, Book of Fasting).
- The dua itself is what **Abdullah ibn Amr** said at his own iftar. The narrator, Ibn Abi Mulaykah, heard him say it. The Prophet ﷺ did not teach these words.
- Al-Busiri says the chain in Ibn Majah is sahih. Ibn Hajar graded it hasan.
- The app labels it "Ibn Majah · graded good", which reads as if it were the Prophet's own dua.

**Options:** (a) keep it with the label "The dua of Abdullah ibn Amr at iftar · Ibn Majah", or (b) remove it to keep the rule "only the Quran and the Prophet's own words". This dua sits at the heart of Tazki's iftar moment, so it's your call.

Sources: [Ithaf al-Khiyara, al-Busiri](https://qaf.ai/passages/c6484812-6252-58e0-a762-cf390351edcf) · [Ithaf al-Mahara, Ibn Hajar](https://qaf.ai/passages/6388136e-97ba-52f3-b7ec-13c85d491f20)

### h164, after a burial: the words are an application, not a quotation
*"O Allah, forgive him. O Allah, make him firm."*

- The hadith (Abu Dawud 3221, graded authentic by al-Hakim) says: "Ask forgiveness for your brother and ask for him to be made firm, for he is being questioned now."
- The Prophet ﷺ gave the instruction. The words "Allahumma ighfir lahu, Allahumma thabbithu" are how Hisn al-Muslim carries it out.
- Keeping it is fine, but it would be more accurate to say "As the Prophet ﷺ instructed" rather than present it as his words.

Source: [al-Musnad al-Musannaf al-Mu'allal](https://qaf.ai/passages/27929c4e-22fe-50b6-81de-4e072406cdbc)

## Small fixes

| Dua | Issue | Fix |
|---|---|---|
| h146 | Reference reads "Al-Bukhari4/119" | "Al-Bukhari 3371" |
| h146 | The Arabic is dual: "for you two" (the Prophet ﷺ said it over al-Hasan and al-Husayn) | Note "said over al-Hasan and al-Husayn" or leave as is |
| h159 | The app has "فزد في حسناته". Al-Hakim's wording is "فزد في إحسانه" | Acceptable, since both wordings are reported. Optionally switch to al-Hakim's wording |
| All | References use old volume/page numbers ("Muslim 2/632") | Add hadith numbers people can look up, as listed below |

## All 15, confirmed

| Dua | App label | Confirmed in | Grade |
|---|---|---|---|
| h121 Grief, debt, being overpowered | Sahih al-Bukhari | Bukhari 6363 | Sahih |
| h123 "Your mercy I hope for" | Abu Dawud · good | Ibn Hibban 970, Ahmad 20430 | Hasan (al-Albani) |
| h136 "Suffice me with what is lawful" | At-Tirmidhi · good | Tirmidhi 3563 | Hasan gharib (al-Tirmidhi) |
| h139 "Nothing is easy except..." | Ibn Hibban · authentic | Ibn Hibban 974, Ibn al-Sunni 351 | Sahih |
| h146 Protection for children | Sahih al-Bukhari | Bukhari 3371 | Sahih |
| h148 Seven times for the sick | At-Tirmidhi, Abu Dawud | Abu Dawud 3106, Tirmidhi 2083 | Sahih (al-Hakim) |
| h154 In a calamity | Sahih Muslim | Muslim 918 | Sahih |
| h156 For the deceased | Sahih Muslim | Muslim 963 | Sahih |
| h157 "Forgive our living and our dead" | Ibn Majah, Ahmad | Abu Dawud 3201, Tirmidhi 1024, Ibn Majah 1498 | Sahih (al-Albani) |
| h159 "Your slave, the son of Your maidservant" | Al-Hakim · authentic | al-Hakim 1/359 | Sahih (al-Hakim, al-Dhahabi) |
| h164 After burial | Abu Dawud, Al-Hakim | Abu Dawud 3221 | See above |
| h177 At iftar | Ibn Majah · good | Ibn Majah (Fasting) | See above |
| h190 For newlyweds | Abu Dawud, Ibn Majah, At-Tirmidhi | Abu Dawud 2130, Tirmidhi 1091, Ibn Majah 1905 | Sahih |
| h212 For a traveller | Ahmad, At-Tirmidhi | Tirmidhi 3443, Ahmad 4524 | Sahih |
| h213 "May Allah give you piety as provision" | At-Tirmidhi | Tirmidhi 3444 | Hasan |

## Added on 14 Dec 2026: 24 more duas (57 in all)

- **16 from the Quran**, checked word for word by `scripts/build-duas.py`: 2:250, 2:286, 3:16, 3:147, 3:173, 3:193, 7:126, 10:85–86, 21:89, 23:97–98, 23:118, 37:100, 46:15, 54:10, 66:8, 71:28.
- **8 from Hisn al-Muslim**, each found in the hadith books through Qaf: the wellbeing dua (Ibn Majah 3871), "Ya Hayyu ya Qayyum" (al-Hakim, an-Nasa'i), the witr dua for guidance (Abu Dawud, at-Tirmidhi), the anxiety dua (Ahmad 3712, Ibn Hibban 972), the dua of distress (Bukhari and Muslim), "La ba's, tahur" for the sick (Bukhari), the guest's dua for the host (Muslim) and "A'udhu bi kalimatillah" (Muslim).
- Left out: "Allahumma inni a'udhu bika an ushrika bika", because its sound chain has different wording from the Hisn al-Muslim text.
- One vowel corrected: in "Ya Hayyu ya Qayyum", the book reads bi-rahmatika, but the dataset had bi-rahmatiki.
