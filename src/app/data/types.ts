// Domain model for the Email Marketing / Automation template. Human-readable
// labels render via i18n keys (statuses, triggers, categories); raw values
// (names, emails, numbers, dates) live in the mock data and stores directly.

// ---- Campaigns ----------------------------------------------------------

export type CampaignStatus = 'rascunho' | 'agendada' | 'enviada';

export interface Campaign {
  id: number;
  name: string;
  subject: string;
  /** sender display name + address, e.g. "Growth <growth@empresa.com>" */
  sender: string;
  /** target list id */
  listId: number;
  status: CampaignStatus;
  /** ISO timestamp the campaign was/will be sent; null for unscheduled drafts */
  scheduledAt: string | null;
  sentAt: string | null;
  /** simple email body (plain text / light markup) */
  body: string;
  recipients: number;
  sent: number;
  opened: number;
  clicked: number;
  unsubscribed: number;
  bounced: number;
  createdAt: string;
}

// ---- Contacts -----------------------------------------------------------

export type ContactStatus = 'ativo' | 'inativo' | 'descadastrado';

export interface Contact {
  id: number;
  name: string;
  email: string;
  status: ContactStatus;
  tags: string[];
  /** ids of lists the contact belongs to */
  lists: number[];
  /** engagement score 0–100 */
  engagement: number;
  /** total campaigns received / opened / clicked (lifetime) */
  received: number;
  opens: number;
  clicks: number;
  location: string;
  subscribedAt: string;
}

// ---- Lists & Segments ---------------------------------------------------

export type ListKind = 'lista' | 'segmento';

export interface ContactList {
  id: number;
  name: string;
  kind: ListKind;
  count: number;
  /** human-readable criteria (segments) or description (lists) */
  criteria: string;
  /** monthly growth rate (%) */
  growth: number;
  color: string;
  createdAt: string;
}

// ---- Automations / Flows ------------------------------------------------

export type TriggerType = 'inscricao' | 'data' | 'tag' | 'clique';
export type StepType = 'gatilho' | 'email' | 'espera' | 'condicao';

export interface AutomationStep {
  id: string;
  type: StepType;
  /** label/title — free text */
  title: string;
  /** secondary descriptor (subject for emails, "3 dias" for waits, etc.) */
  detail: string;
  /** emails: open/click rate of this step (%) */
  openRate?: number;
  clickRate?: number;
}

export type AutomationStatus = 'ativo' | 'pausado';

export interface Automation {
  id: number;
  name: string;
  trigger: TriggerType;
  status: AutomationStatus;
  steps: AutomationStep[];
  /** contacts currently inside the flow */
  active: number;
  /** total contacts that completed the flow */
  completed: number;
  conversionRate: number;
  createdAt: string;
}

// ---- Email templates ----------------------------------------------------

export type TemplateCategory = 'newsletter' | 'promocao' | 'boasvindas' | 'transacional' | 'evento';

export interface EmailTemplate {
  id: number;
  name: string;
  category: TemplateCategory;
  /** preview accent color for the thumbnail */
  color: string;
  /** times this template has been used */
  uses: number;
  updatedAt: string;
}

// ---- Dashboard / reports series -----------------------------------------

export interface TimeSeries {
  categories: string[];
  sends: number[];
  opens: number[];
  clicks: number[];
}
