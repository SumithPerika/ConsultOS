'use client';

import React, { useState } from 'react';
import { FormProvider } from 'react-hook-form';

import WizardProgress from '@/components/project/wizardprogress';
import ProjectDetails from '@/components/project/projectdetails';
import DiscoveryMode from '@/components/project/discoverymode';
import DeliverySection from '@/components/project/deliverysection';
import OutputSelection from '@/components/project/outputselection';
import ReviewWorkspace from '@/components/project/reviewworkspace';
import { ProjectFormData } from '@/components/project/types';
import { useProjectForm } from '@/lib/hooks/useProjectForm';
import { useRouter } from "next/navigation";

const STEPS = [
  'Project Details',
  'Discovery Mode',
  'Delivery',
  'Output Selection',
  'Review Summary',
];

export default function CreateProjectWizardPage() {
  const [currentStep, setCurrentStep] = useState(1);

  const methods = useProjectForm();
  const router = useRouter();

  const formData = methods.watch() as ProjectFormData;

  const updateFormData = (fields: Partial<ProjectFormData>) => {
    Object.entries(fields).forEach(([key, value]) => {
      methods.setValue(
        key as keyof ProjectFormData,
        value as never,
        {
          shouldDirty: true,
          shouldValidate: true,
        }
      );
    });
  };

  const handleNext = () =>
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));

  const handleBack = () =>
    setCurrentStep((prev) => Math.max(prev - 1, 1));

  return (
    <FormProvider {...methods}>
      <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col antialiased">
        <WizardProgress currentStep={currentStep} steps={STEPS} />

        <main className="relative flex-1 flex items-center justify-center overflow-y-auto p-6 sm:p-12">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[250px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-zinc-900/80 bg-zinc-950 p-6 shadow-xl shadow-black/40 sm:p-8">
            {currentStep === 1 && (
              <ProjectDetails
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
              />
            )}

            {currentStep === 2 && (
              <DiscoveryMode
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}

            {currentStep === 3 && (
              <DeliverySection
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}

            {currentStep === 4 && (
              <OutputSelection
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}

            {currentStep === 5 && (
              <ReviewWorkspace
                formData={formData}
                onBack={handleBack}
              />
            )}
          </div>
        </main>
      </div>
    </FormProvider>
  );
}