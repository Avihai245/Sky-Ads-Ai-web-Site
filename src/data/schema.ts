import type { QA } from './site'
export const faqSchema = (items: QA[]) => ({ '@type': 'FAQPage', mainEntity: items.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) })
