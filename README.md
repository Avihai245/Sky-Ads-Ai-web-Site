# האתר של Sky Ads Ai

אתר השיווק של המערכת: סטטי, בעברית ובעוד ארבע שפות, בנוי ב-Astro. המערכת עצמה נמצאת במאגר אחר ואינה תלויה בו.

```bash
npm install
npm run dev      # פיתוח, localhost:4321
npm run build    # בנייה לתיקייה dist
npm run check    # קישורים, כותרות, meta, JSON-LD, תמונות ואורך מאמרים
npm run og       # תמונות שיתוף, אחרי שינוי כותרת של מאמר (דורש Playwright)
```

## איפה משנים מה

| מה | איפה |
|---|---|
| אימייל, כתובת המערכת, תפריט | `src/data/site.ts` |
| עשרת עמודי היכולות | `src/data/features.ts` |
| מאמרים | `src/content/blog/*.md` |
| מילון מושגים | `src/data/glossary.ts` |
| צבעים ועיצוב | `src/styles/site.css`, והשכבה של האור והעומק ב-`src/styles/wow.css` |
| סרטון הפתיח | `public/media/`, ואיך מציירים אותו מחדש: `scripts/sky-film/README.md` |
| גופנים | `src/styles/fonts.css` |
| שאר העמודים | `src/pages/` |

מפת האתר, `robots.txt`, `llms.txt`, `llms-full.txt` (כל המאמרים בקובץ אחד, לכלי AI) ו-`rss.xml` נוצרים לבד בכל בנייה.

אחרי כל בנייה של הענף הראשי, `scripts/indexnow.mjs` מודיע ל-Bing ולמנועים שתומכים ב-IndexNow אילו עמודים חדשים או השתנו. המפתח הוא הקובץ `public/c1d9d85d530762b158d1ffdf8a98651a.txt`, והוא ציבורי בכוונה. ל-Google אין הודעה כזאת: שם מגישים את מפת האתר פעם אחת ב-Search Console.

## שפות

העברית היא המקור ויושבת בשורש האתר. שאר השפות הן תיקיות עם אותן כתובות: `/en/` אנגלית, `/es/` ספרדית, `/pt/` פורטוגזית (ברזיל), `/ar/` ערבית.

- אין עמודים כפולים בקוד. אחרי הבנייה, `src/i18n/translate.mjs` כותב כל עמוד שוב בכל שפה, לפי המילון שלה: `src/i18n/en.json`, `es.json`, `pt.json`, `ar.json` (משפט בעברית מול תרגום).
- שיניתם משפט בעברית? הוסיפו את המשפט החדש לארבעת המילונים. מה שחסר מופיע ב-`.astro/i18n-missing.json` אחרי `npm run build`, ו-`npm run check` נכשל עד שמשלימים.
- `<1>…</1>` ו-`<2/>` בתוך משפט הם קישורים והדגשות. כולם חייבים להופיע גם בתרגום.
- כותרת של עמוד או מאמר השתנתה? אחרי המילונים מריצים גם `npm run og`, שמצייר את תמונות השיתוף בכל השפות.
- עיצוב לפי שפה (כיוון, גופן ערבי, תפריט השפות): `src/styles/lang.css`.

## משתני סביבה (לא חובה)

- `SITE_URL`: הדומיין שבו האתר עולה. ברירת המחדל `https://skyadsai.com`.
- `PUBLIC_LEAD_ENDPOINT`: כתובת שמקבלת את טופס יצירת הקשר ב-POST כ-JSON (name, email, phone, kind, message, source, lang). בלי זה הטופס פותח הודעת מייל מוכנה.

## העלאה לאוויר

`amplify.yml` ו-`customHttp.yml` מוכנים ל-AWS Amplify. בכל אירוח סטטי אחר: מריצים `npm run build` ומעלים את `dist`.
