import { Injectable, effect, signal } from '@angular/core';
import { AUTOMATIONS, CAMPAIGNS, CONTACTS, LISTS, TEMPLATES } from '../../data/mock';
import type {
  Automation,
  AutomationStep,
  Campaign,
  Contact,
  ContactList,
  EmailTemplate,
  TriggerType,
} from '../../data/types';

const COLORS = ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438', '#7592ff', '#9b8afb'];

/** Draft passed from the "create campaign" modal. */
export interface CampaignDraft {
  name: string;
  subject: string;
  sender: string;
  listId: number;
  body: string;
  /** ISO datetime; empty string = send now */
  scheduledAt: string;
}

const STORAGE_KEY = 'mg-mkt';

interface Persisted {
  campaigns: Campaign[];
  contacts: Contact[];
  lists: ContactList[];
  automations: Automation[];
  templates: EmailTemplate[];
}

function load(): Persisted {
  const fallback: Persisted = {
    campaigns: CAMPAIGNS,
    contacts: CONTACTS,
    lists: LISTS,
    automations: AUTOMATIONS,
    templates: TEMPLATES,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

let seq = 1000;
const nextId = () => ++seq;

const SAMPLE_NAMES = ['Beatriz Nunes', 'Caio Moraes', 'Diana Castro', 'Enzo Pires', 'Fernanda Rocha', 'Gustavo Dias'];

@Injectable({ providedIn: 'root' })
export class MktService {
  private initial = load();

  readonly campaigns = signal<Campaign[]>(this.initial.campaigns);
  readonly contacts = signal<Contact[]>(this.initial.contacts);
  readonly lists = signal<ContactList[]>(this.initial.lists);
  readonly automations = signal<Automation[]>(this.initial.automations);
  readonly templates = signal<EmailTemplate[]>(this.initial.templates);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            campaigns: this.campaigns(),
            contacts: this.contacts(),
            lists: this.lists(),
            automations: this.automations(),
            templates: this.templates(),
          })
        );
      } catch {}
    });
  }

  // --- Campaigns ---
  createCampaign(draft: CampaignDraft): Campaign {
    const id = nextId();
    const list = this.lists().find((l) => l.id === draft.listId);
    const scheduled = draft.scheduledAt.trim() !== '';
    const campaign: Campaign = {
      id,
      name: draft.name,
      subject: draft.subject,
      sender: draft.sender,
      listId: draft.listId,
      status: scheduled ? 'agendada' : 'rascunho',
      scheduledAt: scheduled ? new Date(draft.scheduledAt).toISOString() : null,
      sentAt: null,
      body: draft.body,
      recipients: list?.count ?? 0,
      sent: 0,
      opened: 0,
      clicked: 0,
      unsubscribed: 0,
      bounced: 0,
      createdAt: new Date().toISOString(),
    };
    this.campaigns.update((arr) => [campaign, ...arr]);
    return campaign;
  }

  scheduleCampaign(id: number, scheduledAt: string) {
    this.campaigns.update((arr) =>
      arr.map((c) =>
        c.id === id ? { ...c, status: 'agendada', scheduledAt: new Date(scheduledAt).toISOString() } : c
      )
    );
  }

  sendCampaign(id: number) {
    this.campaigns.update((arr) =>
      arr.map((c) => {
        if (c.id !== id) return c;
        const sent = c.recipients;
        const opened = Math.round(sent * 0.34);
        const clicked = Math.round(sent * 0.07);
        return {
          ...c,
          status: 'enviada',
          sentAt: new Date().toISOString(),
          scheduledAt: c.scheduledAt ?? new Date().toISOString(),
          sent,
          opened,
          clicked,
          unsubscribed: Math.round(sent * 0.003),
          bounced: 0,
        };
      })
    );
  }

  removeCampaign(id: number) {
    this.campaigns.update((arr) => arr.filter((c) => c.id !== id));
  }

  // --- Contacts ---
  addContact(c: Pick<Contact, 'name' | 'email'> & Partial<Contact>): Contact {
    const id = nextId();
    const contact: Contact = {
      id,
      name: c.name,
      email: c.email,
      status: c.status ?? 'ativo',
      tags: c.tags ?? ['newsletter'],
      lists: c.lists ?? [1],
      engagement: c.engagement ?? 50,
      received: 0,
      opens: 0,
      clicks: 0,
      location: c.location ?? 'São Paulo',
      subscribedAt: new Date().toISOString(),
    };
    this.contacts.update((arr) => [contact, ...arr]);
    return contact;
  }

  importContacts(count = 6): number {
    const created: Contact[] = [];
    for (let i = 0; i < count; i++) {
      const id = nextId();
      const name = SAMPLE_NAMES[i % SAMPLE_NAMES.length];
      const slug = name.toLowerCase().replace(/\s+/g, '.').normalize('NFD').replace(/[̀-ͯ]/g, '');
      created.push({
        id, name, email: `${slug}.${id}@email.com`, status: 'ativo',
        tags: ['newsletter'], lists: [1], engagement: 50, received: 0, opens: 0, clicks: 0,
        location: 'São Paulo', subscribedAt: new Date().toISOString(),
      });
    }
    this.contacts.update((arr) => [...created, ...arr]);
    return created.length;
  }

  removeContact(id: number) {
    this.contacts.update((arr) => arr.filter((c) => c.id !== id));
  }

  // --- Lists / Segments ---
  createSegment(name: string, criteria: string): ContactList {
    const id = nextId();
    const seg: ContactList = {
      id, name, kind: 'segmento', count: Math.round(500 + Math.random() * 4000),
      criteria, growth: 0, color: COLORS[this.lists().length % COLORS.length],
      createdAt: new Date().toISOString(),
    };
    this.lists.update((arr) => [seg, ...arr]);
    return seg;
  }

  removeList(id: number) {
    this.lists.update((arr) => arr.filter((l) => l.id !== id));
  }

  // --- Automations ---
  toggleAutomation(id: number) {
    this.automations.update((arr) =>
      arr.map((a) =>
        a.id === id
          ? { ...a, status: a.status === 'ativo' ? 'pausado' : 'ativo', active: a.status === 'ativo' ? 0 : a.active }
          : a
      )
    );
  }

  createAutomation(name: string, trigger: TriggerType): Automation {
    const id = nextId();
    const steps: AutomationStep[] = [
      { id: 's1', type: 'gatilho', title: `flow.trigger.${trigger}`, detail: '—' },
      { id: 's2', type: 'email', title: 'Novo email', detail: 'Imediato', openRate: 0, clickRate: 0 },
    ];
    const automation: Automation = {
      id, name, trigger, status: 'pausado', steps,
      active: 0, completed: 0, conversionRate: 0, createdAt: new Date().toISOString(),
    };
    this.automations.update((arr) => [automation, ...arr]);
    return automation;
  }

  reset() {
    this.campaigns.set(CAMPAIGNS);
    this.contacts.set(CONTACTS);
    this.lists.set(LISTS);
    this.automations.set(AUTOMATIONS);
    this.templates.set(TEMPLATES);
  }
}
