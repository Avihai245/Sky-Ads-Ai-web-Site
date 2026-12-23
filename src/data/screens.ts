export type ScreenName = 'campaigns' | 'autopilot' | 'organic' | 'social' | 'leads' | 'reports' | 'studio' | 'landing' | 'approve' | 'mcp' | 'agency' | 'clients'
// names of the older screenshots that are now drawn screens
export const DRAWN: Record<string, ScreenName> = { campaigns: 'campaigns', 'business-campaigns': 'campaigns', autopilot: 'autopilot', 'organic-score': 'organic', 'social-cal': 'social', 'business-leads': 'leads', 'reports-table': 'reports', owner: 'agency', clients: 'clients', studio: 'studio' }
// the screen of every capability
export const OF: Record<string, ScreenName> = { autopilot: 'autopilot', campaigns: 'campaigns', 'landing-pages': 'landing', 'ai-studio': 'studio', social: 'social', 'seo-geo': 'organic', 'leads-crm': 'leads', reports: 'reports', 'client-approvals': 'approve', 'ai-assistant': 'mcp' }
