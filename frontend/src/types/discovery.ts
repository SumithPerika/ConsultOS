export type ProcessingStage =
  | "Idle"
  | "Uploading"
  | "OCR"
  | "Reading"
  | "Analyzing"
  | "Extracting"
  | "GeneratingQuestions"
  | "Completed"
  | "Error";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  status: "Uploading" | "Uploaded" | "Failed";
}

export interface Requirement {
  id: string;
  category:
    | "Business Goal"
    | "Functional"
    | "Non Functional"
    | "Integration"
    | "Constraint"
    | "Assumption";

  title: string;

  description: string;

  confidence: number;
}

export interface ClarificationQuestion {
  id: string;

  question: string;

  answer?: string;

  resolved: boolean;
}

export interface AIInsight {
  id: string;

  type:
    | "Risk"
    | "Warning"
    | "Suggestion"
    | "Missing Information";

  title: string;

  description: string;
}

export interface DiscoveryState {
  uploadedFiles: UploadedFile[];

  processingStage: ProcessingStage;

  processingProgress: number;

  requirements: Requirement[];

  clarificationQuestions: ClarificationQuestion[];

  insights: AIInsight[];
}