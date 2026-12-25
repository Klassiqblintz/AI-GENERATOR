"use client";

export default function PromptEditor({
  value,
  onChange,
  onClear,
}: {
  value: string;
  onChange: (text: string) => void;
  onClear: () => void;
}) {
  const examples = [
    "Change the background to a misty mountain sunrise",
    "Make it look like a Renaissance oil painting",
    "Remove the person in the background",
    "Convert to a vibrant cyberpunk night scene",
  ];

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-48 min-h-24 rounded-md border border-border bg-background p-3 resize-y text-main-text placeholder:text-secondary-text/60 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        placeholder="Describe how you want the image edited. For example: 'Change the background to a sunset scene with mountains and a lake, make the person wear a red dress, add a vintage filter'..."
      />
      <div className="flex items-end justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={onClear}
            className="text-xs text-red-400 hover:text-red-300 underline"
          >
            Clear
          </button>
          {examples.map((ex, i) => (
            <button
              key={i}
              onClick={() => onChange(ex)}
              className="text-xs text-primary hover:text-violet underline"
            >
              Example {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
