/**
 * Lead + contact persistence for development / small-scale deployment.
 *
 * The public API of this module mirrors the future Prisma/PostgreSQL
 * repository (project_requests, project_files, admin_notes, activity_logs,
 * contacts per docs/trd.md). Swapping to Prisma means re-implementing these
 * functions — no UI or route code needs to change.
 *
 * Data lives in `.data/` (gitignored). Not for multi-instance production.
 */

import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

const DATA_DIR =
  process.env.CTRLPASS_DATA_DIR ?? path.join(process.cwd(), ".data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");
const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");

/* ------------------------------------------------------------------ */
/* Types (mirror the future database schema)                           */
/* ------------------------------------------------------------------ */

export type LeadStatus =
  | "NEW"
  | "REVIEWING"
  | "CONTACTED"
  | "DISCOVERY"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "WON"
  | "LOST";

export interface LeadFileRecord {
  id: string;
  fileName: string;
  storageKey: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  action:
    | "LEAD_CREATED"
    | "STATUS_CHANGED"
    | "NOTE_ADDED"
    | "CONTACTED"
    | "PROPOSAL_SENT";
  metadata?: string;
  createdAt: string;
}

export interface AdminNoteRecord {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  projectNumber: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  projectType: string;
  services: string[];
  budget: string;
  timeline: string;
  description: string;
  currentWebsite: string;
  references: string[];
  competitors: string;
  specialRequirements: string;
  files: LeadFileRecord[];
  status: LeadStatus;
  activity: ActivityRecord[];
  notes: AdminNoteRecord[];
  createdAt: string;
  updatedAt: string;
}

export type ContactStatus = "NEW" | "READ" | "RESPONDED" | "ARCHIVED";

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Low-level JSON persistence                                          */
/* ------------------------------------------------------------------ */

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2), "utf8");
}

/**
 * Serialize every read-modify-write cycle. Concurrent submissions would
 * otherwise race (read → mutate → write) and silently drop one record —
 * unacceptable for a lead pipeline ("project submissions must not
 * disappear", docs/trd.md §54). A database transaction replaces this in
 * production.
 */
let writeQueue: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(fn, fn);
  writeQueue = run.catch(() => undefined);
  return run;
}

function nextProjectNumber(leads: LeadRecord[]): string {
  const max = leads.reduce((m, lead) => {
    const n = Number.parseInt(lead.projectNumber.replace("XB-", ""), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 1000);
  return `XB-${max + 1}`;
}

/* ------------------------------------------------------------------ */
/* Leads                                                               */
/* ------------------------------------------------------------------ */

export interface CreateLeadInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  projectType: string;
  services: string[];
  budget: string;
  timeline: string;
  description: string;
  currentWebsite: string;
  references: string[];
  competitors: string;
  specialRequirements: string;
}

async function createLeadLocked(
  input: CreateLeadInput,
  files: LeadFileRecord[] = [],
): Promise<LeadRecord> {
  const db = await readJson<{ leads: LeadRecord[] }>(LEADS_FILE, {
    leads: [],
  });
  const now = new Date().toISOString();
  const lead: LeadRecord = {
    id: randomUUID(),
    projectNumber: nextProjectNumber(db.leads),
    status: "NEW",
    ...input,
    files,
    activity: [
      {
        id: randomUUID(),
        action: "LEAD_CREATED",
        createdAt: now,
      },
    ],
    notes: [],
    createdAt: now,
    updatedAt: now,
  };
  db.leads.push(lead);
  await writeJson(LEADS_FILE, db);
  return lead;
}

export async function listLeads(): Promise<LeadRecord[]> {
  const db = await readJson<{ leads: LeadRecord[] }>(LEADS_FILE, {
    leads: [],
  });
  return db.leads;
}

export async function getLead(id: string): Promise<LeadRecord | null> {
  const leads = await listLeads();
  return leads.find((lead) => lead.id === id) ?? null;
}

async function updateLeadFilesLocked(
  id: string,
  files: LeadFileRecord[],
): Promise<LeadRecord | null> {
  const db = await readJson<{ leads: LeadRecord[] }>(LEADS_FILE, {
    leads: [],
  });
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return null;
  lead.files = [...lead.files, ...files];
  lead.updatedAt = new Date().toISOString();
  await writeJson(LEADS_FILE, db);
  return lead;
}

async function updateLeadStatusLocked(
  id: string,
  status: LeadStatus,
): Promise<LeadRecord | null> {
  const db = await readJson<{ leads: LeadRecord[] }>(LEADS_FILE, {
    leads: [],
  });
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return null;
  lead.status = status;
  lead.updatedAt = new Date().toISOString();
  lead.activity.push({
    id: randomUUID(),
    action: "STATUS_CHANGED",
    metadata: status,
    createdAt: lead.updatedAt,
  });
  await writeJson(LEADS_FILE, db);
  return lead;
}

async function addLeadNoteLocked(
  id: string,
  author: string,
  content: string,
): Promise<LeadRecord | null> {
  const db = await readJson<{ leads: LeadRecord[] }>(LEADS_FILE, {
    leads: [],
  });
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return null;
  const now = new Date().toISOString();
  lead.notes.push({ id: randomUUID(), author, content, createdAt: now });
  lead.activity.push({
    id: randomUUID(),
    action: "NOTE_ADDED",
    createdAt: now,
  });
  lead.updatedAt = now;
  await writeJson(LEADS_FILE, db);
  return lead;
}

/* ------------------------------------------------------------------ */
/* Contacts                                                            */
/* ------------------------------------------------------------------ */

async function createContactLocked(input: {
  name: string;
  email: string;
  company: string;
  message: string;
}): Promise<ContactRecord> {
  const db = await readJson<{ contacts: ContactRecord[] }>(CONTACTS_FILE, {
    contacts: [],
  });
  const contact: ContactRecord = {
    id: randomUUID(),
    status: "NEW",
    ...input,
    createdAt: new Date().toISOString(),
  };
  db.contacts.push(contact);
  await writeJson(CONTACTS_FILE, db);
  return contact;
}

/* ------------------------------------------------------------------ */
/* Locked public API — serializes read-modify-write cycles             */
/* ------------------------------------------------------------------ */

export function createLead(input: CreateLeadInput, files: LeadFileRecord[] = []) {
  return withLock(() => createLeadLocked(input, files));
}

export function updateLeadStatus(id: string, status: LeadStatus) {
  return withLock(() => updateLeadStatusLocked(id, status));
}

export function addLeadNote(id: string, author: string, content: string) {
  return withLock(() => addLeadNoteLocked(id, author, content));
}

export function updateLeadFiles(id: string, files: LeadFileRecord[]) {
  return withLock(() => updateLeadFilesLocked(id, files));
}

export function createContact(input: {
  name: string;
  email: string;
  company: string;
  message: string;
}) {
  return withLock(() => createContactLocked(input));
}
