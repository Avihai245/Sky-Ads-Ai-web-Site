// The languages of the site. Hebrew is the source and lives at the root; every other language is a folder with the same paths.
// money: what ₪ becomes in the sample screens. comma: numbers are written 1.000 and 9,4
export const LANGS = [
  { code: 'he', tag: 'he-IL', og: 'he_IL', name: 'עברית', dir: 'rtl' },
  { code: 'en', tag: 'en', og: 'en_US', name: 'English', dir: 'ltr', money: '$' },
  { code: 'es', tag: 'es', og: 'es_LA', name: 'Español', dir: 'ltr', money: '$' },
  { code: 'pt', tag: 'pt-BR', og: 'pt_BR', name: 'Português', dir: 'ltr', money: 'R$', comma: true },
  { code: 'ar', tag: 'ar', og: 'ar_AR', name: 'العربية', dir: 'rtl' },
]
/** The same page in another language. `path` is the Hebrew (root) path. */
export const inLang = (path, code) => (code === 'he' ? path : `/${code}${path}`)
