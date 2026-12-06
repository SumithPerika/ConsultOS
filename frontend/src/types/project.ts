export interface ProjectFormData {
  // Step 1
  projectName: string;
  clientName: string;
  industry: string;
  description: string;

  // Step 2
  discoveryMethod: 'upload' | 'voice' | 'manual' | 'documents';
  discoveryNotes: string;
  uploadedFiles: string[];

  // Step 3
  documentsRequired: string[];
  timeline: string;
  teamSize: number;
  priority: 'low' | 'medium' | 'high' | 'critical';

  // Step 4
  outputs: {
    brd: boolean;
    prd: boolean;
    srs: boolean;
    architecture: boolean;
    userStories: boolean;
    uiFlows: boolean;
    testCases: boolean;
  };
}

export interface StepComponentProps {
  formData: ProjectFormData;
  updateFormData: (fields: Partial<ProjectFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}