// One sample business for every screen on the site, so the numbers agree wherever they are shown.
// Six months, the same monthly spend. Everything on screen is marked as sample data.
export const DEMO = 'הדמיה של המערכת, עם נתונים להמחשה'
export const MONTHS = ['1', '2', '3', '4', '5', '6']
export const LEADS = [130, 210, 340, 540, 800, 1000] // the last step is +25%; 7,900 / 1,000 = 7.9, and 7,900 / 130 = 60.8 (87% better)
export const REV = [5.5, 5.4, 6.2, 7.1, 8.6, 9.4, 11.8, 13.1, 14.9, 17.6, 18.4, 21.2, 24.6, 26.3, 27.9, 31.5, 34.8, 36.2, 39.9, 43.1, 44.6, 48.8, 52, 54.9, 58.3, 62.7, 66.4] // thousands, 30 days back from every week
export const SPEND = 7.9
export const VISITS = [2140, 2170, 2230, 2290, 2360, 2480, 2590, 2740] // +28% in two months
export const CAMPAIGNS = [
  { name: 'השתלות שיניים', where: 'Meta', spend: 3610, clicks: 7300, leads: 490, cpl: '7.4', roas: '9.2', up: 31, better: 88, line: [8, 9, 11, 14, 15, 19, 24, 27, 33, 38] },
  { name: 'יישור שיניים', where: 'Google', spend: 2790, clicks: 5400, leads: 340, cpl: '8.2', roas: '8.6', up: 22, better: 86, line: [6, 8, 9, 10, 14, 15, 19, 21, 26, 29] },
  { name: 'הלבנת שיניים', where: 'Meta', spend: 1500, clicks: 3100, leads: 170, cpl: '8.8', roas: '6.1', up: 16, better: 84, line: [4, 5, 5, 7, 8, 9, 11, 12, 14, 17] },
] as const
export const n = (v: number) => v.toLocaleString('en-US')
// a line inside a box of 100 by 100
export const path = (v: readonly number[], lo: number, hi: number) => v.map((y, i) => `${i ? 'L' : 'M'}${((i / (v.length - 1)) * 100).toFixed(2)} ${(100 - ((y - lo) / (hi - lo)) * 100).toFixed(2)}`).join(' ')
