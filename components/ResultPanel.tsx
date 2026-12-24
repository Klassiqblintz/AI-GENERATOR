"use client";

import { useState } from "react";
import { Download as DownloadIcon, Trash2 as TrashIcon } from "lucide-react";

export default function ResultPanel({
  original,
  generated,
  onDownload,
  onClear,
  onRegenerate,
  isRegenerating,
}: {
  original: string | null;
  generated: string | null;
  onDownload: () => void;
  onClear: () => void;
  onRegenerate: () => Promise<void>;
  isRegenerating: boolean;
}) {
  const [splitPosition, setSplitPosition] = useState(50);

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-main-text">Result Workspace</h2>
        <button
          onClick={onClear}
          className="text-xs text-red-400 hover:text-red-300 underline"
        >
          <TrashIcon className="w-4 h-4 mr-1" /> Clear
        </button>
      </div>

      {/* Comparison slider */}
      <div className="relative h-[26rem] w-full rounded-lg overflow-hidden bg-black/40 mb-4 flex items-center justify-center">
        <img
          src={original ?? undefined}
          alt="Original"
          className="absolute inset-0 w-full h-full object-contain"
        />
        <img
          src={generated ?? undefined}
          alt="Generated"
          className="absolute inset-0 w-full h-full object-contain"
          style={{ clipPath: `inset(0 ${100 - splitPosition}% 0 0)` }}
        />
        <div className="absolute left-1 top-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
          Original
        </div>
        <div className="absolute right-1 top-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
          Generated
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-secondary-text rounded-full appearance-none cursor-pointer accent-primary text-xs">
          <input
            type="range"
            min="0"
            max="100"
            value={splitPosition}
            onChange={(e) => setSplitPosition(Number(e.target.value))}
            className="w-full h-full p-0 opacity-0 hover:opacity-100 z-10"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 justify-end items-start">
        <button
          onClick={onRegenerate}
          className="px-4 py-2 bg-secondary-text/10 text-secondary-text text-sm rounded-md hover:bg-secondary-text/20 transition-colors disabled:opacity-60"
          disabled={isRegenerating}
        >
          {isRegenerating ? "Regenerating…" : "Regenerate"}
        </button>
        <button
          onClick={onDownload}
          className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary/90 transition-colors"
        >
          <DownloadIcon className="w-4 h-4 mr-2" /> Download
        </button>
      </div>
    </div>
  );
}
