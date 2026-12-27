// The sample businesses of the control room on the home page. All sample data, and the figures of each agree with each other:
// return = revenue / spend, cost per lead = spend / leads, and with approval the revenue is 3% lower.
import { CAMPAIGNS, REV, SPEND } from './demo'
import type { IconName } from './icons'
export type Trade = {
  tab: string; icon: IconName; name: string; rev: number[]; spend: number; step: number // thousands; step = one line of the chart's grid
  kpi: [auto: number, ask: number, up: number, upAsk?: number][] // revenue, return, leads, cost per lead, each with the change under it
  camp: [string, number][]; acts: [string, string][] // in the order: budget, ad, site, post, page
}
// from the first month to the last along a curve of its own
const grow = (from: number, to: number, p: number, w: number) => Array.from({ length: 27 }, (_, i) => { const x = i / 26; return +(from + (to - from) * (x ** p + w * Math.sin(x * 17) * x * (1 - x))).toFixed(1) })
const SELF = 'נוצר לבד, עם הלוגו והצבעים של העסק', WIDER: [string, string] = ['הרחבת המודעה המובילה ל-3 גרסאות', 'היא נלחצת פי 2 מהמודעות האחרות']
export const TRADES: Trade[] = [
  { tab: 'מרפאת שיניים', icon: 'tooth', name: 'מרפאת שיניים סמייל', rev: REV, spend: SPEND, step: 20, kpi: [[66360, 64430, 12], [8.4, 8.2, 12], [1000, 970, 25, 21], [7.9, 8.1, 87]],
    camp: CAMPAIGNS.map(c => [`${c.name}, ${c.where}`, +c.roas]),
    acts: [['עוד ₪27 ליום לקמפיין ההשתלות', 'כל שקל שם מחזיר ₪9.2, יותר מכל קמפיין אחר'], WIDER, ['כותרות חדשות ב-3 עמודים באתר', 'הכניסות מגוגל עלו ב-28% בחודשיים'], ['ברכת חנוכה עלתה לאינסטגרם ולפייסבוק', 'נוצרה לבד, עם הלוגו והצבעים של העסק'], ['גרסה חדשה לדף הנחיתה', 'ממירה 9.4% מהכניסות, במקום 6.1%']] },
  { tab: 'אסתטיקה', icon: 'sparkles', name: 'קליניקת גלואו לאסתטיקה', rev: grow(8.6, 85.5, 1.35, .22), spend: 9.5, step: 25, kpi: [[85500, 83010, 10], [9, 8.7, 10], [760, 738, 20, 17], [12.5, 12.9, 80]],
    camp: [['טיפולי פנים, Meta', 10.1], ['הסרת שיער בלייזר, Google', 8.9], ['עיצוב גבות, Meta', 6.9]],
    acts: [['עוד ₪35 ליום לקמפיין טיפולי הפנים', 'כל שקל שם מחזיר ₪10.1, יותר מכל קמפיין אחר'], WIDER, ['כותרות חדשות ב-3 עמודים באתר', 'הכניסות מגוגל עלו ב-24% בחודשיים'], ['פוסט על טיפוח בחורף עלה לאינסטגרם', SELF], ['דף נחיתה חדש לטיפולי פנים', 'ממיר 8.2% מהכניסות, במקום 5.3%']] },
  { tab: 'קונסטרקשן', icon: 'hammer', name: 'אורבן בנייה ושיפוצים', rev: grow(22, 198, 1.75, .16), spend: 18, step: 60, kpi: [[198000, 192230, 9], [11, 10.7, 9], [240, 233, 18, 15], [75, 77.3, 70]],
    camp: [['שיפוץ בתים, Google', 12.4], ['שיפוץ מטבחים, Google', 10.6], ['תוספות בנייה, Meta', 8.7]],
    acts: [['עוד ₪60 ליום לקמפיין שיפוץ הבתים', 'כל שקל שם מחזיר ₪12.4, יותר מכל קמפיין אחר'], WIDER, ['דף חדש באתר על עלות שיפוץ בית', 'הביא 19 פניות מגוגל החודש'], ['תמונות מפרויקט שהסתיים עלו לפייסבוק', SELF], ['טופס קצר יותר בדף הנחיתה', 'ממיר 5.8% מהכניסות, במקום 3.4%']] },
  { tab: 'גארג׳ דור', icon: 'garage', name: 'אקספרס גארג׳ דור', rev: grow(14, 84, 1.05, .3), spend: 12, step: 25, kpi: [[84000, 81550, 6], [7, 6.8, 6], [480, 466, 22, 19], [25, 25.8, 65]],
    camp: [['תיקון דלתות מוסך, Google', 7.9], ['התקנת דלת חדשה, Google', 7.1], ['החלפת קפיצים, Meta', 5.3]],
    acts: [['עוד ₪40 ליום לקמפיין תיקון הדלתות', 'כל שקל שם מחזיר ₪7.9, יותר מכל קמפיין אחר'], WIDER, ['דף לכל אזור שירות באתר', 'הכניסות מגוגל עלו ב-31% בחודשיים'], ['טיפים לתחזוקת דלת מוסך עלו לפייסבוק', SELF], ['כפתור חיוג גדול בדף הנחיתה', 'ממיר 11.2% מהכניסות, במקום 7.5%']] },
  { tab: 'נדל״ן', icon: 'home', name: 'הום נדל״ן', rev: grow(22.5, 180, 1.5, .24), spend: 15, step: 60, kpi: [[180000, 174760, 8], [12, 11.7, 8], [300, 291, 15, 11], [50, 51.5, 75]],
    camp: [['מוכרי דירות, Meta', 13.6], ['פרויקט חדש, Google', 11.5], ['הערכת שווי דירה, Meta', 9.8]],
    acts: [['עוד ₪50 ליום לקמפיין מוכרי הדירות', 'כל שקל שם מחזיר ₪13.6, יותר מכל קמפיין אחר'], WIDER, ['מדריך שכונות חדש באתר', 'הביא 22 פניות של מוכרים החודש'], ['נכס חדש עלה לאינסטגרם ולפייסבוק', SELF], ['דף נחיתה להערכת שווי דירה', 'ממיר 7.6% מהכניסות, במקום 4.1%']] },
]
