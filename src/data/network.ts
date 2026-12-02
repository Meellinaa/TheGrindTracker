export type ContactKind = "recruiter" | "student" | "professional";

export type OutreachStatus =
  | "to-contact"
  | "drafted"
  | "contacted"
  | "replied"
  | "connected";

export type NetworkContact = {
  id: string;
  name: string;
  role: string;
  company: string;
  kind: ContactKind;
  profileUrl: string;
  sourceUrl: string;
  reason: string;
  status: OutreachStatus;
  notes?: string;
  lastContactedOn?: string;
  followUpOn?: string;
  draft?: string;
  isStarter?: boolean;
};

export const CONTACT_KINDS: Record<
  ContactKind,
  { label: string; shortLabel: string; emoji: string; description: string }
> = {
  recruiter: {
    label: "Recruiters & hiring teams",
    shortLabel: "Recruiting",
    emoji: "💌",
    description: "Application advice, early-talent programs, and what teams look for.",
  },
  student: {
    label: "Students & recent grads",
    shortLabel: "Peer advice",
    emoji: "🌱",
    description: "Honest internship experiences, interview tips, and lessons from people just ahead of you.",
  },
  professional: {
    label: "Engineers & product people",
    shortLabel: "Role advice",
    emoji: "🛠️",
    description: "Role-specific perspective from people building software and products.",
  },
};

export const OUTREACH_STATUSES: Record<
  OutreachStatus,
  { label: string; emoji: string }
> = {
  "to-contact": { label: "Worth reaching out", emoji: "✨" },
  drafted: { label: "Draft ready", emoji: "📝" },
  contacted: { label: "Message sent", emoji: "💌" },
  replied: { label: "Replied", emoji: "💬" },
  connected: { label: "Connected", emoji: "🤝" },
};

/**
 * Public-profile starter suggestions. These show relevant experience, not
 * guaranteed interest, a referral, or a promise that someone will respond.
 */
export const STARTER_CONTACTS: NetworkContact[] = [
  {
    id: "starter-alison-evans-adnani",
    name: "Alison Evans Adnani",
    role: "Early Talent Leader",
    company: "Shopify",
    kind: "recruiter",
    profileUrl: "https://linkedin.com/in/evansadnani",
    sourceUrl: "https://linkedin.com/in/evansadnani",
    reason:
      "Leads Early Talent program management across Dev Degree, engineering internships, and PM/design apprenticeships.",
    status: "to-contact",
    isStarter: true,
  },
  {
    id: "starter-madi-fuller",
    name: "Madi Fuller",
    role: "Lead, Campus Recruitment & Early Talent Programs",
    company: "Wealthsimple",
    kind: "recruiter",
    profileUrl: "https://linkedin.com/in/madi-fuller",
    sourceUrl:
      "https://uwaterloo.ca/hire/news/wealthsimple-leverages-co-op-students-entrepreneurial-spirit",
    reason:
      "Works on campus and early-talent hiring; her public background also includes mentorship and resume coaching.",
    status: "to-contact",
    isStarter: true,
  },
  {
    id: "starter-alexandria-williams",
    name: "Alexandria Williams",
    role: "Staff University Recruiter",
    company: "Intuit",
    kind: "recruiter",
    profileUrl: "https://linkedin.com/in/alexandria90",
    sourceUrl: "https://linkedin.com/in/alexandria90",
    reason:
      "Focuses on university recruiting and has shared Toronto student events and software co-op openings; previously worked in early talent at RBC and Stripe.",
    status: "to-contact",
    isStarter: true,
  },
  {
    id: "starter-ethan-qiu",
    name: "Ethan Qiu",
    role: "Engineering Intern & Computer Science Student",
    company: "Shopify / University of Toronto",
    kind: "student",
    profileUrl: "https://linkedin.com/in/qiu-ethan",
    sourceUrl: "https://www.ethanqiu.ca/",
    reason:
      "A current Shopify engineering intern whose public profile says he is always open to connecting with people building meaningful tech.",
    status: "to-contact",
    isStarter: true,
  },
  {
    id: "starter-polina-slavskaya",
    name: "Polina Slavskaya",
    role: "Staff Software Engineer",
    company: "Wealthsimple",
    kind: "professional",
    profileUrl: "https://linkedin.com/in/polinaslavskaya",
    sourceUrl:
      "https://medium.com/@thrashmetalsoul/building-analytics-for-ada-from-scratch-with-airflow-and-redshift-ee2d58730ce1",
    reason:
      "Builds software at Wealthsimple, previously led engineering work at Ada, and has written publicly about technical architecture.",
    status: "to-contact",
    isStarter: true,
  },
  {
    id: "starter-minh-an-ho",
    name: "Minh-An Ho",
    role: "Senior Program Manager, Product",
    company: "Shopify",
    kind: "professional",
    profileUrl: "https://linkedin.com/in/minhanho",
    sourceUrl:
      "https://www.linkedin.com/posts/minhanho_apprentice-product-manager-spring-2027-activity-7523036506408747008-0YrE",
    reason:
      "Works with Shopify product teams, shares Apprentice Product Manager updates, and lists mentoring and education experience.",
    status: "to-contact",
    isStarter: true,
  },
];

export function buildOutreachDraft(contact: Pick<NetworkContact, "name" | "kind" | "company" | "role">) {
  const firstName = contact.name.trim().split(/\s+/)[0] || "there";

  if (contact.kind === "student") {
    return `Hi ${firstName}, I’m exploring software engineering and product internships and came across your public profile. Since you’re currently at ${contact.company}, I’d love to ask: what is one thing you wish you’d known before applying? No worries if you’re busy — thanks for reading!`;
  }

  if (contact.kind === "professional") {
    return `Hi ${firstName}, I’m exploring software engineering and product opportunities and came across your work as ${contact.role} at ${contact.company}. If you’re open to it, I’d really appreciate one piece of advice on what helps an early-career candidate grow in this field. No worries if you’re busy — thank you!`;
  }

  return `Hi ${firstName}, I’m currently exploring software engineering and product internships and came across your work in early talent at ${contact.company}. If you’re open to it, I’d love to ask one quick question about what helps an early-career applicant stand out. No worries if you’re busy — thank you for reading!`;
}
