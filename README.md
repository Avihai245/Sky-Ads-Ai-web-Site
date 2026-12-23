# האתר של Sky Ads Ai

אתר השיווק של המערכת: סטטי, בעברית, בנוי ב-Astro. המערכת עצמה נמצאת במאגר אחר ואינה תלויה בו.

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
| צבעים ועיצוב | `src/styles/site.css` |
| שאר העמודים | `src/pages/` |

מפת האתר, `robots.txt`, `llms.txt` ו-`rss.xml` נוצרים לבד בכל בנייה.

## משתני סביבה (לא חובה)

- `SITE_URL`: הדומיין שבו האתר עולה. ברירת המחדל `https://skyadsai.com`.
- `PUBLIC_LEAD_ENDPOINT`: כתובת שמקבלת את טופס יצירת הקשר ב-POST כ-JSON (name, email, phone, kind, message, source). בלי זה הטופס פותח הודעת מייל מוכנה.

## העלאה לאוויר

`amplify.yml` ו-`customHttp.yml` מוכנים ל-AWS Amplify. בכל אירוח סטטי אחר: מריצים `npm run build` ומעלים את `dist`.
