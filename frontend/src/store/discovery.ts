"use client";

import { create } from "zustand";

import {
  AIInsight,
  ClarificationQuestion,
  DiscoveryState,
  ProcessingStage,
  Requirement,
  UploadedFile,
} from "@/types/discovery";

interface DiscoveryStore extends DiscoveryState {
  setProcessingStage: (stage: ProcessingStage) => void;

  setProcessingProgress: (progress: number) => void;

  addUploadedFile: (file: UploadedFile) => void;

  updateUploadedFile: (
    id: string,
    status: UploadedFile["status"]
  ) => void;

  removeUploadedFile: (id: string) => void;

  setRequirements: (requirements: Requirement[]) => void;

  setClarificationQuestions: (
    questions: ClarificationQuestion[]
  ) => void;

  setInsights: (insights: AIInsight[]) => void;

  resetDiscovery: () => void;
}

const initialState: DiscoveryState = {
  uploadedFiles: [],

  processingStage: "Idle",

  processingProgress: 0,

  requirements: [],

  clarificationQuestions: [],

  insights: [],
};

export const useDiscoveryStore = create<DiscoveryStore>((set) => ({
  ...initialState,

  setProcessingStage: (stage) =>
    set({
      processingStage: stage,
    }),

  setProcessingProgress: (progress) =>
    set({
      processingProgress: progress,
    }),

  addUploadedFile: (file) =>
    set((state) => ({
      uploadedFiles: [...state.uploadedFiles, file],
    })),

  updateUploadedFile: (id, status) =>
    set((state) => ({
      uploadedFiles: state.uploadedFiles.map((file) =>
        file.id === id
          ? {
              ...file,
              status,
            }
          : file
      ),
    })),

  removeUploadedFile: (id) =>
    set((state) => ({
      uploadedFiles: state.uploadedFiles.filter(
        (file) => file.id !== id
      ),
    })),

  setRequirements: (requirements) =>
    set({
      requirements,
    }),

  setClarificationQuestions: (questions) =>
    set({
      clarificationQuestions: questions,
    }),

  setInsights: (insights) =>
    set({
      insights,
    }),

  resetDiscovery: () =>
    set(initialState),
}));