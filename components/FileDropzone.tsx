"use client";

import { useState, useRef, DragEvent } from "react";

export default function FileDropzone({
  onFile,
  preview,
  dimensions,
  fileSize,
  onRemove,
}: {
  onFile: (file: File) => void;
  preview: string | null;
  dimensions: string | null;
  fileSize: string | null;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const VALID_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

  const handleFileSelect = (file: File) => {
    if (!VALID_TYPES.includes(file.type)) {
      alert("Unsupported file format. Please upload PNG, JPG, JPEG, or WEBP.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      alert("File too large. Maximum 20MB allowed.");
      return;
    }
    onFile(file);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (VALID_TYPES.includes(file.type) && file.size <= 20 * 1024 * 1024) {
        handleFileSelect(file);
      } else if (!VALID_TYPES.includes(file.type)) {
        alert("Unsupported file format");
      } else {
        alert("File too large");
      }
    }
  };

  return (
    <div
      className={`min-h-[200px] border border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
        isDragging ? "border-primary bg-primary/5" : "border-border"
      }`}
      onDragEnter={(e) => { e.preventDefault(); dragCounter.current++; setIsDragging(true); }}
      onDragLeave={(e) => { e.preventDefault(); dragCounter.current--; if (dragCounter.current <= 0) { dragCounter.current = 0; setIsDragging(false); } }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={VALID_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
          }
        }}
      />
      {preview ? (
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-border">
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <div className="text-sm space-y-1">
            <p className="text-main-text">Image uploaded</p>
            {dimensions && <p className="text-secondary-text">{dimensions}</p>}
            {fileSize && <p className="text-secondary-text">{fileSize}</p>}
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => inputRef.current?.click()}
              className="text-xs text-primary underline"
            >
              Replace
            </button>
            <button
              onClick={onRemove}
              className="text-xs text-red-400 underline"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-main-text">Drag & Drop or Click to Upload</p>
          <p className="text-xs text-secondary-text">PNG, JPG, JPEG, WEBP · Max 20MB</p>
          <button
            onClick={() => inputRef.current?.click()}
            className="text-xs text-primary underline"
          >
            Browse Files
          </button>
        </div>
      )}
    </div>
  );
}
