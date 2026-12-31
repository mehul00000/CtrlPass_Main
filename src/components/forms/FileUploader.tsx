"use client";

import { useRef, useState } from "react";
import { FileText, Trash2, UploadCloud } from "lucide-react";
import {
  MAX_FILES,
  MAX_FILE_SIZE_MB,
  validateFile,
} from "@/lib/validation/project-request";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Project file uploader: drag & drop + picker, client-side type/size/count
 * validation (the API re-validates everything independently).
 */
export default function FileUploader({ files, onChange }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const errors: string[] = [];
    const accepted: File[] = [];

    for (const file of Array.from(incoming)) {
      const fileError = validateFile(file);
      if (fileError) errors.push(fileError);
      else accepted.push(file);
    }

    if (files.length + accepted.length > MAX_FILES) {
      errors.push(`Maximum ${MAX_FILES} files per submission.`);
      const allowed = MAX_FILES - files.length;
      accepted.length = Math.max(0, allowed);
    }

    setError(errors.length > 0 ? errors[0] : null);
    if (accepted.length > 0) onChange([...files, ...accepted]);
  };

  const removeFile = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
    setError(null);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-8 py-10 text-center transition-colors",
          dragging
            ? "border-accent-soft bg-accent/10"
            : "border-white/20 bg-white/[0.03] hover:border-accent/50",
        )}
      >
        <UploadCloud
          size={30}
          strokeWidth={1.5}
          className="text-accent-soft"
        />
        <p className="text-sm text-gray-300">
          Drag files here or{" "}
          <span className="font-bold text-accent-soft">browse</span>
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gray-600">
          PNG · JPG · WEBP · PDF · ZIP · DOCX — max {MAX_FILE_SIZE_MB}MB each, up
          to {MAX_FILES} files
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.webp,.pdf,.zip,.docx"
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                <FileText size={16} className="flex-shrink-0 text-accent-soft" />
                <span className="truncate text-sm text-gray-300">
                  {file.name}
                </span>
              </span>
              <span className="flex flex-shrink-0 items-center gap-4">
                <span className="font-mono text-xs text-gray-600">
                  {formatSize(file.size)}
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  aria-label={`Remove ${file.name}`}
                  className="text-gray-500 transition-colors hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
