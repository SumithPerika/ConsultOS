"use client";

import { DragEvent, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDiscovery } from "@/hooks/useDiscovery";

interface UploadZoneProps {
  onUploadComplete: () => void;
}

export function UploadZone({ onUploadComplete }: UploadZoneProps) {
  const params = useParams();
  const projectId = params.projectId as string;

  const inputRef = useRef<HTMLInputElement | null>(null);

  const { upload, loading } = useDiscovery(projectId);

  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSelectFiles = () => {
    inputRef.current?.click();
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    try {
      setMessage(null);

      for (const file of Array.from(files)) {
        await upload(file);
      }

      setMessage("Documents uploaded and processed successfully.");
      onUploadComplete();
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Upload failed.");
      }
    } finally {
      setIsDragging(false);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    await handleFiles(event.dataTransfer.files);
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-[2rem] border border-dashed p-10 text-center shadow-[0_0_0_1px_rgba(255,255,255,0.02)] transition ${
        isDragging
          ? "border-cyan-400 bg-cyan-500/10"
          : "border-cyan-500/30 bg-zinc-950/70"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />

      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-cyan-500/10">
        <UploadCloud className="h-10 w-10 text-cyan-400" />
      </div>

      <h2 className="mt-6 text-2xl font-semibold text-white">
        Upload Project Documents
      </h2>

      <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
        Upload BRDs, meeting notes, PDFs, Word documents, Excel sheets,
        screenshots, or any project-related material. Our AI Business Analyst
        will analyze them to extract requirements automatically.
      </p>

      <div className="mt-8 flex justify-center gap-4">
        <Button
          type="button"
          onClick={handleSelectFiles}
          disabled={loading}
        >
          {loading ? "Uploading & Processing..." : "Select Files"}
        </Button>

        <Button
          type="button"
          variant="secondary"
          className="border-white/10 bg-transparent"
          disabled={loading}
          onClick={handleSelectFiles}
        >
          Drag & Drop
        </Button>
      </div>

      {message && (
        <p className="mt-4 text-sm text-cyan-300">
          {message}
        </p>
      )}

      <div className="mt-8 rounded-2xl border border-white/5 bg-zinc-900/60 p-4">
        <p className="text-xs uppercase tracking-wider text-zinc-500">
          Supported Formats
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {[
            "PDF",
            "DOCX",
            "XLSX",
            "PPTX",
            "TXT",
            "PNG",
            "JPG",
            "JPEG",
          ].map((format) => (
            <span
              key={format}
              className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300"
            >
              {format}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
