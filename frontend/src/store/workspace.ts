"use client";

import { create } from "zustand";

export type WorkspacePhase =
  | "Discovery"
  | "Requirements"
  | "BRD"
  | "PRD"
  | "Architecture"
  | "Review"
  | "Completed";

export type HealthStatus =
  | "Healthy"
  | "Warning"
  | "Critical";

export type DeliverableStatus =
  | "Pending"
  | "Queued"
  | "Running"
  | "Review"
  | "Completed";

export type AgentStatusType =
  | "Idle"
  | "Queued"
  | "Running"
  | "Completed"
  | "Failed";

export interface WorkspaceOutputs {
  brd: boolean;
  prd: boolean;
  srs: boolean;
  architecture: boolean;
  userStories: boolean;
  uiFlows: boolean;
  testCases: boolean;
}

export interface WorkspaceActivity {
  id: string;
  title: string;
  time: string;
}

export interface WorkspaceDeliverable {
  id: string;
  name: string;
  enabled: boolean;
  progress: number;
  status: DeliverableStatus;
}

export interface WorkspaceRequirement {
  id: string;
  title: string;
}

export interface WorkspaceQuestion {
  id: string;
  question: string;
}

export interface WorkspaceAgent {
  id: string;
  name: string;
  status: AgentStatusType;
}

export interface WorkspaceNotification {
  id: string;
  title: string;
  type: "info" | "success" | "warning" | "error";
}

interface WorkspaceState {
  projectId: number | null;

  phase: WorkspacePhase;

  progress: number;

  health: HealthStatus;

  deliverables: WorkspaceDeliverable[];

  activities: WorkspaceActivity[];

  requirements: WorkspaceRequirement[];

  questions: WorkspaceQuestion[];

  agents: WorkspaceAgent[];

  notifications: WorkspaceNotification[];

  initializeWorkspace: (
    outputs: WorkspaceOutputs,
    projectId?: number | null
  ) => void;

  updateDeliverable: (
    id: string,
    progress: number,
    status: DeliverableStatus
  ) => void;

  addActivity: (
    activity: WorkspaceActivity
  ) => void;

  addRequirement: (
    requirement: WorkspaceRequirement
  ) => void;

  addQuestion: (
    question: WorkspaceQuestion
  ) => void;

  addNotification: (
    notification: WorkspaceNotification
  ) => void;

  updateAgent: (
    id: string,
    status: AgentStatusType
  ) => void;

  setPhase: (
    phase: WorkspacePhase
  ) => void;

  setProgress: (
    progress: number
  ) => void;

  setHealth: (
    health: HealthStatus
  ) => void;

  resetWorkspace: () => void;
}

const deliverableNames: Record<
  keyof WorkspaceOutputs,
  string
> = {
  brd: "Business Requirements Document",
  prd: "Product Requirements Document",
  srs: "Software Requirements Specification",
  architecture: "Solution Architecture",
  userStories: "User Stories",
  uiFlows: "UI Flows",
  testCases: "Test Cases",
};

function createDefaultAgents(): WorkspaceAgent[] {
  return [
    {
      id: "ba",
      name: "Business Analyst",
      status: "Idle",
    },
    {
      id: "architect",
      name: "Solution Architect",
      status: "Idle",
    },
    {
      id: "uiux",
      name: "UX Specialist",
      status: "Idle",
    },
    {
      id: "qa",
      name: "QA Engineer",
      status: "Idle",
    },
  ];
}

export const useWorkspaceStore =
  create<WorkspaceState>((set) => ({
    projectId: null,

    phase: "Discovery",

    progress: 0,

    health: "Healthy",

    deliverables: [],

    activities: [],

    requirements: [],

    questions: [],

    notifications: [],

    agents: createDefaultAgents(),

    initializeWorkspace: (outputs, projectId = null) =>
      set({
        projectId,

        phase: "Discovery",

        progress: 0,

        health: "Healthy",

        activities: [
          {
            id: crypto.randomUUID(),
            title: "Project Workspace Created",
            time: "Just now",
          },
        ],

        deliverables: (
          Object.keys(deliverableNames) as (keyof WorkspaceOutputs)[]
        ).map((key) => {
          const enabled = Boolean(outputs?.[key]);

          return {
            id: key,
            name: deliverableNames[key],
            enabled,
            progress: 0,
            status: enabled
              ? "Pending"
              : "Queued",
          };
        }),

        requirements: [],

        questions: [],

        notifications: [],

        agents: createDefaultAgents(),
      }),

    updateDeliverable: (
      id,
      progress,
      status
    ) =>
      set((state) => ({
        deliverables:
          state.deliverables.map((item) =>
            item.id === id
              ? {
                  ...item,
                  progress,
                  status,
                }
              : item
          ),
      })),

    addActivity: (activity) =>
      set((state) => ({
        activities: [
          activity,
          ...state.activities,
        ],
      })),

    addRequirement: (requirement) =>
      set((state) => ({
        requirements: [
          ...state.requirements,
          requirement,
        ],
      })),

    addQuestion: (question) =>
      set((state) => ({
        questions: [
          ...state.questions,
          question,
        ],
      })),

    addNotification: (notification) =>
      set((state) => ({
        notifications: [
          notification,
          ...state.notifications,
        ],
      })),

    updateAgent: (id, status) =>
      set((state) => ({
        agents: state.agents.map(
          (agent) =>
            agent.id === id
              ? {
                  ...agent,
                  status,
                }
              : agent
        ),
      })),

    setPhase: (phase) =>
      set({
        phase,
      }),

    setProgress: (progress) =>
      set({
        progress,
      }),

    setHealth: (health) =>
      set({
        health,
      }),

    resetWorkspace: () =>
      set({
        projectId: null,

        phase: "Discovery",

        progress: 0,

        health: "Healthy",

        deliverables: [],

        activities: [],

        requirements: [],

        questions: [],

        notifications: [],

        agents: createDefaultAgents(),
      }),
  }));
