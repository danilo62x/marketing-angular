import type { Campaign, Contact } from './types';
import { LIST_GROWTH } from './mock';

// ---- Campaigns ----------------------------------------------------------

export interface CampaignFilters {
  query?: string;
  status?: string;
  listId?: number;
}

export function filterCampaigns(list: Campaign[], f: CampaignFilters): Campaign[] {
  let out = list;
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    out = out.filter((c) => c.name.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q));
  }
  if (f.status) out = out.filter((c) => c.status === f.status);
  if (f.listId) out = out.filter((c) => c.listId === f.listId);
  return out;
}

/** Open rate of a single campaign (%). */
export function openRate(c: Campaign): number {
  return c.sent === 0 ? 0 : (c.opened / c.sent) * 100;
}

/** Click rate of a single campaign (%). */
export function clickRate(c: Campaign): number {
  return c.sent === 0 ? 0 : (c.clicked / c.sent) * 100;
}

/** Click-to-open / conversion rate of a single campaign (%). */
export function conversionRate(c: Campaign): number {
  return c.opened === 0 ? 0 : (c.clicked / c.opened) * 100;
}

// ---- Contacts -----------------------------------------------------------

export interface ContactFilters {
  query?: string;
  status?: string;
  tag?: string;
  listId?: number;
}

export function filterContacts(list: Contact[], f: ContactFilters): Contact[] {
  let out = list;
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    out = out.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }
  if (f.status) out = out.filter((c) => c.status === f.status);
  if (f.tag) out = out.filter((c) => c.tags.includes(f.tag!));
  if (f.listId) out = out.filter((c) => c.lists.includes(f.listId!));
  return out;
}

/** Count of contacts grouped by status. */
export function contactsByStatus(contacts: Contact[]) {
  return {
    ativo: contacts.filter((c) => c.status === 'ativo').length,
    inativo: contacts.filter((c) => c.status === 'inativo').length,
    descadastrado: contacts.filter((c) => c.status === 'descadastrado').length,
  };
}

// ---- Derived dashboard metrics -----------------------------------------

export interface MarketingMetrics {
  subscribers: number;
  avgOpenRate: number;
  avgClickRate: number;
  campaignsSent: number;
  /** net list growth this period */
  listGrowth: number;
}

export function computeMetrics(campaigns: Campaign[], contacts: Contact[]): MarketingMetrics {
  const sent = campaigns.filter((c) => c.status === 'enviada');
  const totalSent = sent.reduce((s, c) => s + c.sent, 0);
  const totalOpened = sent.reduce((s, c) => s + c.opened, 0);
  const totalClicked = sent.reduce((s, c) => s + c.clicked, 0);
  const added = LIST_GROWTH.added.reduce((s, n) => s + n, 0);
  const removed = LIST_GROWTH.removed.reduce((s, n) => s + n, 0);
  return {
    subscribers: contacts.filter((c) => c.status !== 'descadastrado').length,
    avgOpenRate: totalSent === 0 ? 0 : (totalOpened / totalSent) * 100,
    avgClickRate: totalSent === 0 ? 0 : (totalClicked / totalSent) * 100,
    campaignsSent: sent.length,
    listGrowth: added - removed,
  };
}

/** Top campaigns by recipients with their open/click rates, for the bar chart. */
export function campaignPerformance(campaigns: Campaign[], limit = 6) {
  return campaigns
    .filter((c) => c.status === 'enviada')
    .sort((a, b) => +new Date(b.sentAt!) - +new Date(a.sentAt!))
    .slice(0, limit)
    .map((c) => ({
      name: c.name,
      openRate: Math.round(openRate(c) * 10) / 10,
      clickRate: Math.round(clickRate(c) * 10) / 10,
    }));
}

/** Recent sent campaigns for the dashboard table. */
export function recentCampaigns(campaigns: Campaign[], limit = 5) {
  return [...campaigns]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, limit);
}
