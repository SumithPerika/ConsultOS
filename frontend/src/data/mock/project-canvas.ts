import {
  BookOpen,
  Bot,
  CheckCircle2,
  Download,
  FileText,
  FolderKanban,
  LayoutGrid,
  Search,
  Settings,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type SidebarItem = {
  label: string;
  icon: LucideIcon;
  active?: boolean;
};

export const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", icon: LayoutGrid, active: true },
  { label: "Projects", icon: FolderKanban },
  { label: "Discovery", icon: Search },
  { label: "Requirements", icon: FileText },
  { label: "Solution Design", icon: Workflow },
  { label: "Documents", icon: BookOpen },
  { label: "Validation", icon: CheckCircle2 },
  { label: "Export", icon: Download },
  { label: "Knowledge Base", icon: FolderKanban },
  { label: "AI Agents", icon: Bot },
  { label: "Settings", icon: Settings },
];

export const projectHeader = {
  title: "ConsultOS Platform",
  subtitle: "AI operating system for software consulting",
  status: "In delivery",
  description:
    "The team is aligning discovery notes, solution design, and delivery artifacts into a single execution-ready workspace.",
};

export const healthMetrics = [
  { label: "Discovery score", value: "94/100", tone: "text-white" },
  { label: "Documentation", value: "87%", tone: "text-cyan-300" },
  { label: "Delivery confidence", value: "High", tone: "text-emerald-300" },
];

export const requirementsSummary = {
  title: "Requirements summary",
  description:
    "The current engagement is progressing from discovery to implementation-ready scope with strong stakeholder alignment.",
  items: [
    "Client intake and discovery notes translated into structured requirements",
    "Business rules captured for approval workflows and data policies",
    "Implementation scope prioritized for MVP release and enterprise expansion",
  ],
};

export const deliverables = [
  { name: "Requirements Brief", type: "Document" },
  { name: "Solution Blueprint", type: "Architecture" },
  { name: "Knowledge Base Draft", type: "Reference" },
];

export const nextAction = {
  title: "Draft the solution design package",
  description:
    "Convert the validated requirements into a delivery-ready architecture brief with integration notes and implementation boundaries.",
  cta: "Open brief",
};

export const openQuestions = [
  "Which integration checkpoints need executive review before the MVP launch?",
  "Should the client portal support role-based permissions in the first release?",
  "What evidence is required to validate the compliance workflow end to end?",
];

export const activityTimeline = [
  {
    title: "Discovery synthesis completed",
    time: "2h ago",
    detail: "Business and technical requirements were consolidated into one working view.",
  },
  {
    title: "Architecture review requested",
    time: "45m ago",
    detail: "The architecture agent flagged integration dependencies for stakeholder review.",
  },
  {
    title: "Document package updated",
    time: "12m ago",
    detail: "The documentation agent published a refreshed proposal and implementation outline.",
  },
];

export const orchestrationAgents = [
  {
    name: "Discovery Orchestrator",
    status: "Online",
    detail: "Gathering stakeholder context and preparing implementation inputs.",
  },
  {
    name: "Requirements Analyst",
    status: "Working",
    detail: "Translating discovery calls into prioritized requirements and business rules.",
  },
  {
    name: "Architecture Agent",
    status: "Queued",
    detail: "Waiting for approval to publish the solution design blueprint.",
  },
  {
    name: "Knowledge Agent",
    status: "Idle",
    detail: "Ready to surface reusable patterns and project memory fragments.",
  },
];
