import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Copy,
  ExternalLink,
  Heart,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CONTACT_KINDS,
  OUTREACH_STATUSES,
  buildOutreachDraft,
  type ContactKind,
  type NetworkContact,
  type OutreachStatus,
} from "@/data/network";
import { useNetwork } from "@/hooks/use-network";

export const Route = createFileRoute("/networking")({
  component: NetworkingPage,
  head: () => ({
    meta: [
      { title: "People to Meet | Job Hunt HQ" },
      {
        name: "description",
        content:
          "Keep a thoughtful networking list with public-profile suggestions, outreach drafts, follow-ups, and notes.",
      },
      { property: "og:title", content: "People to Meet | Job Hunt HQ" },
      {
        property: "og:description",
        content:
          "Find recruiters, students, engineers, and product people worth learning from, then track every hello.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

const KIND_ORDER: ContactKind[] = ["recruiter", "student", "professional"];
const STATUS_COLORS: Record<OutreachStatus, string> = {
  "to-contact": "var(--warning)",
  drafted: "var(--info)",
  contacted: "var(--accent)",
  replied: "var(--success)",
  connected: "var(--primary)",
};
const KIND_COLORS: Record<ContactKind, string> = {
  recruiter: "var(--primary)",
  student: "var(--success)",
  professional: "var(--info)",
};
const NETWORK_PEP_TALKS = [
  "One genuine hello is enough for today 🌷",
  "You do not need a perfect message — just a real one ✨",
  "Small conversations can open surprisingly big doors 💌",
  "Be curious, be kind, and do not be afraid to say hi 🌱",
];

function NetworkingPage() {
  const { contacts, hydrated, addContact, updateContact, removeContact } = useNetwork();
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | ContactKind>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | OutreachStatus>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [messageId, setMessageId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((contact) => {
      if (kindFilter !== "all" && contact.kind !== kindFilter) return false;
      if (statusFilter !== "all" && contact.status !== statusFilter) return false;
      if (!q) return true;
      return [contact.name, contact.role, contact.company, contact.reason, contact.notes ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [contacts, query, kindFilter, statusFilter]);

  const stats = useMemo(() => {
    const contacted = contacts.filter((contact) =>
      ["contacted", "replied", "connected"].includes(contact.status),
    ).length;
    const replies = contacts.filter((contact) =>
      ["replied", "connected"].includes(contact.status),
    ).length;
    const today = new Date().toISOString().slice(0, 10);
    const followUps = contacts.filter(
      (contact) =>
        contact.followUpOn && contact.followUpOn <= today && contact.status !== "connected",
    ).length;
    return { contacted, replies, followUps };
  }, [contacts]);

  const editingContact = contacts.find((contact) => contact.id === editingId) ?? null;
  const messageContact = contacts.find((contact) => contact.id === messageId) ?? null;
  const pct = contacts.length ? Math.round((stats.contacted / contacts.length) * 100) : 0;
  const pep = NETWORK_PEP_TALKS[new Date().getDate() % NETWORK_PEP_TALKS.length];

  const changeStatus = (contact: NetworkContact, status: OutreachStatus) => {
    const patch: Partial<NetworkContact> = { status };
    if (["contacted", "replied", "connected"].includes(status) && !contact.lastContactedOn) {
      patch.lastContactedOn = new Date().toISOString().slice(0, 10);
    }
    updateContact(contact.id, patch);
  };

  if (!hydrated) return null;

  return (
    <div className="min-h-screen">
      <header className="border-b border-border/40 backdrop-blur-xl sticky top-0 z-40 bg-background/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl gradient-hero glow flex items-center justify-center">
              <UsersRound className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                People to <span className="text-gradient">meet</span> 💌
              </h1>
              <p className="text-xs text-muted-foreground">A little networking corner inside Job Hunt HQ</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button asChild variant="secondary">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to jobs
              </Link>
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add person
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="rounded-2xl border border-border/60 bg-card/70 card-shadow p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-1 max-w-2xl">
              <p className="font-bold text-base sm:text-lg">Your people era starts here ✨</p>
              <p className="text-sm text-muted-foreground">
                A thoughtful list of people worth learning from — not a wall of awkward cold messages.
              </p>
              <p className="text-xs text-muted-foreground">{pep}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-3xl sm:text-4xl font-black text-gradient leading-none">{pct}%</p>
              <p className="text-xs text-muted-foreground">
                {stats.contacted} of {contacts.length} contacted
              </p>
            </div>
          </div>
          <div
            className="h-4 rounded-full bg-muted overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="People contacted"
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.max(pct, stats.contacted > 0 ? 3 : 0)}%`,
                background:
                  "linear-gradient(90deg, var(--primary), var(--accent), var(--info), var(--success))",
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-muted text-muted-foreground">
              ✨ {contacts.length} people saved
            </span>
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ background: "color-mix(in oklab, var(--success) 35%, transparent)" }}
            >
              💬 {stats.replies} {stats.replies === 1 ? "reply" : "replies"}
            </span>
            <span
              className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ background: "color-mix(in oklab, var(--warning) 45%, transparent)" }}
            >
              ⏰ {stats.followUps} follow-ups due
            </span>
          </div>
        </section>

        <section className="rounded-2xl border border-border/60 bg-card/50 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-start gap-3">
            <Heart className="h-5 w-5 mt-0.5 text-primary shrink-0" fill="currentColor" />
            <div>
              <p className="font-bold text-sm">Tiny goal: pick just one person 🌷</p>
              <p className="text-xs text-muted-foreground">
                Ask one real question, keep it short, and make it easy for them to say no.
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground sm:max-w-xs">
            Starter suggestions show relevant public experience, not confirmed interest or a promised referral.
          </p>
        </section>

        <section className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, role, company, or notes…"
              className="pl-9 h-11 rounded-xl bg-card/60 border-border/60"
            />
          </div>
          <Select value={kindFilter} onValueChange={(value) => setKindFilter(value as "all" | ContactKind)}>
            <SelectTrigger className="h-11 rounded-xl bg-card/60 border-border/60 w-[190px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Everyone</SelectItem>
              {KIND_ORDER.map((kind) => (
                <SelectItem key={kind} value={kind}>
                  {CONTACT_KINDS[kind].emoji} {CONTACT_KINDS[kind].shortLabel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as "all" | OutreachStatus)}
          >
            <SelectTrigger className="h-11 rounded-xl bg-card/60 border-border/60 w-[190px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any outreach status</SelectItem>
              {Object.entries(OUTREACH_STATUSES).map(([status, meta]) => (
                <SelectItem key={status} value={status}>
                  {meta.emoji} {meta.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        <div className="space-y-8">
          {KIND_ORDER.map((kind) => {
            const group = filtered.filter((contact) => contact.kind === kind);
            if (!group.length) return null;
            return (
              <section key={kind} className="space-y-3">
                <div className="flex items-end justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <h2 className="font-black text-lg">
                      {CONTACT_KINDS[kind].emoji} {CONTACT_KINDS[kind].label}
                    </h2>
                    <p className="text-xs text-muted-foreground">{CONTACT_KINDS[kind].description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{group.length} shown</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                  {group.map((contact) => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      onStatus={(status) => changeStatus(contact, status)}
                      onMessage={() => setMessageId(contact.id)}
                      onEdit={() => setEditingId(contact.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-card/40">
            <UsersRound className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
            <p className="font-bold">No people match those filters</p>
            <p className="text-sm text-muted-foreground mt-1">Try another search or add someone new 💌</p>
          </div>
        )}

        <footer className="text-center text-xs text-muted-foreground pt-6 pb-4 space-y-1">
          <p>Your networking entries stay in this browser, separate from your job application data.</p>
          <p>Personalize every draft and only use public contact routes people have chosen to share.</p>
        </footer>
      </main>

      <ContactEditor
        open={addOpen}
        onOpenChange={setAddOpen}
        contact={null}
        onAdd={addContact}
        onUpdate={updateContact}
        onRemove={removeContact}
      />
      <ContactEditor
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) setEditingId(null);
        }}
        contact={editingContact}
        onAdd={addContact}
        onUpdate={updateContact}
        onRemove={removeContact}
      />
      <MessageDialog
        contact={messageContact}
        onOpenChange={(open) => {
          if (!open) setMessageId(null);
        }}
        onSave={updateContact}
      />
    </div>
  );
}

function ContactCard({
  contact,
  onStatus,
  onMessage,
  onEdit,
}: {
  contact: NetworkContact;
  onStatus: (status: OutreachStatus) => void;
  onMessage: () => void;
  onEdit: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const followUpDue = !!contact.followUpOn && contact.followUpOn <= today && contact.status !== "connected";
  const initials = contact.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <article className="rounded-2xl border border-border/60 bg-card/80 card-shadow p-4 space-y-3 flex flex-col">
      <div className="flex items-start gap-3">
        <div
          className="h-11 w-11 rounded-2xl flex items-center justify-center font-black text-sm shrink-0"
          style={{ background: `color-mix(in oklab, ${KIND_COLORS[contact.kind]} 48%, transparent)` }}
          aria-hidden="true"
        >
          {initials || <UserRound className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-black leading-tight">{contact.name}</h3>
            <span className="text-lg shrink-0" title={CONTACT_KINDS[contact.kind].shortLabel}>
              {CONTACT_KINDS[contact.kind].emoji}
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-snug mt-1">{contact.role}</p>
          <p className="text-sm font-bold mt-1 flex items-start gap-1.5">
            <Building2 className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
            {contact.company}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-muted/55 p-3">
        <p className="text-xs font-bold mb-1">Why they’re worth a hello</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{contact.reason}</p>
      </div>

      {contact.notes && (
        <p className="text-xs text-muted-foreground line-clamp-2">
          <span className="font-bold text-foreground">Your note:</span> {contact.notes}
        </p>
      )}

      {followUpDue && (
        <p
          className="text-xs font-bold rounded-lg px-2.5 py-2 flex items-center gap-1.5"
          style={{ background: "color-mix(in oklab, var(--warning) 40%, transparent)" }}
        >
          <CalendarDays className="h-3.5 w-3.5" /> Follow-up is due — a gentle check-in is okay 💌
        </p>
      )}

      <div className="space-y-2 mt-auto pt-1">
        <Select value={contact.status} onValueChange={(value) => onStatus(value as OutreachStatus)}>
          <SelectTrigger
            className="w-full h-10 rounded-xl border-border/60"
            style={{ background: `color-mix(in oklab, ${STATUS_COLORS[contact.status]} 24%, transparent)` }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(OUTREACH_STATUSES).map(([status, meta]) => (
              <SelectItem key={status} value={status}>
                {meta.emoji} {meta.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" className="flex-1" onClick={onMessage}>
            <MessageCircle className="h-4 w-4 mr-1.5" /> Draft hello
          </Button>
          {contact.profileUrl && (
            <Button asChild size="sm" variant="secondary" className="flex-1">
              <a href={contact.profileUrl} target="_blank" rel="noreferrer">
                Open profile <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
              </a>
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onEdit} aria-label={`Edit ${contact.name}`}>
            <Pencil className="h-4 w-4" />
          </Button>
        </div>
        {contact.sourceUrl && (
          <a
            href={contact.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-4"
          >
            Check the public source <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  );
}

type ContactFormState = {
  name: string;
  role: string;
  company: string;
  kind: ContactKind;
  profileUrl: string;
  sourceUrl: string;
  reason: string;
  status: OutreachStatus;
  notes: string;
  lastContactedOn: string;
  followUpOn: string;
};

const EMPTY_FORM: ContactFormState = {
  name: "",
  role: "",
  company: "",
  kind: "recruiter",
  profileUrl: "",
  sourceUrl: "",
  reason: "",
  status: "to-contact",
  notes: "",
  lastContactedOn: "",
  followUpOn: "",
};

function ContactEditor({
  open,
  onOpenChange,
  contact,
  onAdd,
  onUpdate,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact: NetworkContact | null;
  onAdd: (contact: Omit<NetworkContact, "id">) => void;
  onUpdate: (id: string, patch: Partial<NetworkContact>) => void;
  onRemove: (id: string) => void;
}) {
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    setForm(
      contact
        ? {
            name: contact.name,
            role: contact.role,
            company: contact.company,
            kind: contact.kind,
            profileUrl: contact.profileUrl,
            sourceUrl: contact.sourceUrl,
            reason: contact.reason,
            status: contact.status,
            notes: contact.notes ?? "",
            lastContactedOn: contact.lastContactedOn ?? "",
            followUpOn: contact.followUpOn ?? "",
          }
        : EMPTY_FORM,
    );
  }, [open, contact]);

  const set = <K extends keyof ContactFormState>(key: K, value: ContactFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };
  const canSave = !!(form.name.trim() && form.role.trim() && form.company.trim());

  const save = () => {
    if (!canSave) return;
    const cleaned = {
      ...form,
      name: form.name.trim(),
      role: form.role.trim(),
      company: form.company.trim(),
      profileUrl: form.profileUrl.trim(),
      sourceUrl: form.sourceUrl.trim() || form.profileUrl.trim(),
      reason: form.reason.trim() || "Added to your personal networking list.",
      notes: form.notes.trim(),
    };
    if (contact) onUpdate(contact.id, cleaned);
    else onAdd({ ...cleaned, isStarter: false });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>{contact ? `Edit ${contact.name}` : "Add someone worth meeting ✨"}</DialogTitle>
          <DialogDescription>
            Save their public profile and the reason you want to learn from them.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Name *">
            <Input value={form.name} onChange={(event) => set("name", event.target.value)} placeholder="Their name" />
          </Field>
          <Field label="Company *">
            <Input value={form.company} onChange={(event) => set("company", event.target.value)} placeholder="Company or school" />
          </Field>
          <Field label="Role *">
            <Input value={form.role} onChange={(event) => set("role", event.target.value)} placeholder="Recruiter, intern, engineer…" />
          </Field>
          <Field label="Person type">
            <Select value={form.kind} onValueChange={(value) => set("kind", value as ContactKind)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {KIND_ORDER.map((kind) => (
                  <SelectItem key={kind} value={kind}>
                    {CONTACT_KINDS[kind].emoji} {CONTACT_KINDS[kind].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Public profile URL">
            <Input value={form.profileUrl} onChange={(event) => set("profileUrl", event.target.value)} placeholder="https://linkedin.com/in/…" />
          </Field>
          <Field label="Source URL (optional)">
            <Input value={form.sourceUrl} onChange={(event) => set("sourceUrl", event.target.value)} placeholder="Article, post, or profile" />
          </Field>
          <Field label="Outreach status">
            <Select value={form.status} onValueChange={(value) => set("status", value as OutreachStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(OUTREACH_STATUSES).map(([status, meta]) => (
                  <SelectItem key={status} value={status}>{meta.emoji} {meta.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Last contacted">
              <Input type="date" value={form.lastContactedOn} onChange={(event) => set("lastContactedOn", event.target.value)} />
            </Field>
            <Field label="Follow up on">
              <Input type="date" value={form.followUpOn} onChange={(event) => set("followUpOn", event.target.value)} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Why are they worth reaching out to?">
              <Textarea value={form.reason} onChange={(event) => set("reason", event.target.value)} placeholder="Their relevant experience, a post you liked, or advice you want to ask for…" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Your notes">
              <Textarea value={form.notes} onChange={(event) => set("notes", event.target.value)} placeholder="Conversation details, shared interests, or what to remember next time…" />
            </Field>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <div>
            {contact && (
              <Button
                type="button"
                variant="ghost"
                className="text-destructive"
                onClick={() => {
                  if (window.confirm(`Remove ${contact.name} from your networking list? This will not affect any job data.`)) {
                    onRemove(contact.id);
                    onOpenChange(false);
                  }
                }}
              >
                <Trash2 className="h-4 w-4 mr-2" /> Remove person
              </Button>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="button" onClick={save} disabled={!canSave}>
              {contact ? "Save changes" : "Add person 💌"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5 block">
      <span className="text-xs font-bold">{label}</span>
      {children}
    </label>
  );
}

function MessageDialog({
  contact,
  onOpenChange,
  onSave,
}: {
  contact: NetworkContact | null;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, patch: Partial<NetworkContact>) => void;
}) {
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!contact) return;
    setDraft(contact.draft ?? buildOutreachDraft(contact));
    setCopied(false);
  }, [contact]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog open={contact !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl">
        {contact && (
          <>
            <DialogHeader>
              <DialogTitle>A tiny hello for {contact.name.split(/\s+/)[0]} 💌</DialogTitle>
              <DialogDescription>
                Draft only — personalize it before sending. No message is sent from this app.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-xl bg-muted/55 p-3 text-xs text-muted-foreground flex gap-2">
              <Sparkles className="h-4 w-4 shrink-0" />
              Add one specific detail from their public work, then ask only one easy question.
            </div>
            <Textarea
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setCopied(false);
              }}
              className="min-h-[220px] leading-relaxed"
              aria-label="Outreach message draft"
            />
            <DialogFooter className="gap-2">
              <Button type="button" variant="secondary" onClick={copy}>
                <Copy className="h-4 w-4 mr-2" /> {copied ? "Copied! ✨" : "Copy draft"}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onSave(contact.id, {
                    draft,
                    status: contact.status === "to-contact" ? "drafted" : contact.status,
                  });
                  onOpenChange(false);
                }}
              >
                <Send className="h-4 w-4 mr-2" /> Save draft
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
