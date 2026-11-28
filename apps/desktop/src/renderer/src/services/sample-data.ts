import type { NativePlatform, PostRecord } from '@pkg/shared-types/src';

/**
 * Design-preview content ONLY. Every record is flagged `source: 'sample'` and the UI labels it as such.
 * It is never real account data and is never saved to the library unless the user explicitly saves it.
 */
const base = (id: string, platform: NativePlatform, creator: string, caption: string, comments: [string, string][], mediaKind: PostRecord['mediaKind'] = 'image'): PostRecord => ({
  id: `sample-${id}`, platform, url: `https://example.invalid/${platform}/${id}`, creator, caption,
  hashtags: Array.from(new Set(caption.match(/#[\p{L}\p{N}_]+/gu) ?? [])),
  capturedAt: '2026-01-01T00:00:00.000Z', mediaKind, source: 'sample',
  comments: comments.map(([author, text], i) => ({ id: `sample-${id}-c${i}`, author, text, source: 'visible' as const })),
  commentStats: { collected: comments.length },
});

export const SAMPLE_POSTS: Record<NativePlatform, PostRecord[]> = {
  instagram: [
    base('ig1', 'instagram', 'lingua.travels', 'Exploring the world, discovering new cultures and learning new languages 🌍 #Travel #Languages #Culture', [['user_one', 'Amazing photography!'], ['ayesha.k', 'کتنی خوبصورت جگہ ہے!'], ['mehmet_t', 'Çok güzel bir yer, teşekkürler!']]),
    base('ig2', 'instagram', 'urdu.daily', 'آج کا لفظ: "حوصلہ" — ہمت اور برداشت۔ #Urdu #WordOfTheDay', [['sara', 'Beautiful meaning'], ['omar', 'شکریہ']]),
    base('ig3', 'instagram', 'turkce.ogren', 'Bugünün kelimesi: "merhaba" ☕ #Turkish #Vocabulary', [['lina', 'Love this series'], ['hasan', 'Çok faydalı']], 'video'),
  ],
  tiktok: [
    base('tt1', 'tiktok', 'polyglot.pk', 'Say "thank you" in 5 languages in 15 seconds 🔥 #LanguageTok #Polyglot', [['zainab', 'Arabic one was perfect'], ['ali', 'شکریہ، بہت مفید'], ['deniz', 'Teşekkürler!']], 'video'),
    base('tt2', 'tiktok', 'arabic.in.60', 'مرحبا! اليوم نتعلم عبارات السفر #Arabic #Travel', [['noor', 'شكرا جزيلا'], ['faisal', 'Very clear pronunciation']], 'video'),
  ],
  facebook: [
    base('fb1', 'facebook', 'Language Learners Group', 'Weekend challenge: write three sentences using today\'s vocabulary and share below. #Challenge #Learning', [['Hira Malik', 'My three sentences are ready!'], ['Kemal Y.', 'Harika bir fikir'], ['Maryam', 'مشاركة رائعة']], 'text'),
    base('fb2', 'facebook', 'Persian Poetry Page', 'شعر امروز — خواندن شعر فارسی بهترین روش یادگیری است #Persian #Poetry', [['Reza', 'عالی بود']], 'text'),
  ],
  youtube: [
    base('yt1', 'youtube', 'Easy Languages Demo', 'Street interviews in Istanbul: What does "home" mean to you? Subtitles in Turkish and English. #Turkish #Subtitles', [['learner42', 'Subtitles helped a lot'], ['usman', 'اردو سب ٹائٹل بھی ہونے چاہئیں'], ['elif', 'Çok güzel video']], 'video'),
    base('yt2', 'youtube', 'Arabic Pronunciation Lab', 'Mastering the letter ع (ayn): practice drills for beginners #Arabic #Pronunciation', [['sam', 'Finally understood it!']], 'video'),
  ],
};
