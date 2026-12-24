"use client";

import { useState, useEffect, useRef } from "react";
import { Palette, Loader2, AlertCircle } from "lucide-react";
import type { ConnectionStatus } from "@/components/ConnectionPanel";
import {
  StatusBadge,
  ConnectionPanel,
  FileDropzone,
  PromptEditor,
  ResultPanel,
} from "@/components";

export default function ImageEditor() {
  const [baseUrl, setBaseUrl] = useState("");
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [apiKeyConfigured, setApiKeyConfigured] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [preview, setPreview] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [editingPrompt, setEditingPrompt] = useState("");
  const [generated, setGenerated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const formatSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [configRes, healthRes] = await Promise.all([
          fetch("/api/config"),
          fetch("/api/connection/health"),
        ]);
        if (!cancelled && configRes.ok) {
          const json = await configRes.json();
          if (json.baseUrl) setBaseUrl(json.baseUrl);
          if (typeof json.apiKeyConfigured === "boolean") {
            setApiKeyConfigured(json.apiKeyConfigured);
          }
        }
        if (!cancelled && healthRes.ok) {
          const json = await healthRes.json();
          if (json.apiKeyConfigured !== undefined) {
            setApiKeyConfigured(!!json.apiKeyConfigured);
          }
        }
      } catch {
        // Config/health failures are non-fatal; Test Connection covers them.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFile = (file: File) => {
    setUploadFile(file);
    setError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPreview(dataUrl);
      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        setDimensions(`${img.width} × ${img.height}`);
        setFileSize(formatSize(file.size));
      };
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setUploadFile(null);
    setPreview(null);
    setDimensions(null);
    setFileSize(null);
    setGenerated(null);
    setError(null);
  };

  const handleTestConnection = async () => {
    if (!baseUrl.trim()) {
      setError("Please enter a Base URL.");
      return;
    }
    setIsTesting(true);
    setError(null);
    try {
      const res = await fetch("/api/connection/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl }),
      });
      const json = await res.json();
      if (json.state === "connected") {
        setConnectionStatus("connected");
        setError(null);
      } else {
        setConnectionStatus("auth-failed");
        setError(json.message || "Test failed");
      }
    } catch (err) {
      setConnectionStatus("server-unavailable");
      setError(err instanceof Error ? err.message : "Test failed.");
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!baseUrl.trim()) {
      setError("Please enter a Base URL.");
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/config/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ baseUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
      setError(null);
      setGenerationStatus("Configuration saved.");
      setTimeout(() => setGenerationStatus(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisconnect = () => {
    setConnectionStatus("disconnected");
    setGenerated(null);
    setError(null);
    setGenerationStatus(null);
  };

  const startTimer = () => {
    setElapsedSeconds(0);
    intervalRef.current = setInterval(
      () => setElapsedSeconds((s) => s + 1),
      1000
    );
  };
  const stopTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setElapsedSeconds(0);
  };

  const handleGenerate = async () => {
    if (!preview || !editingPrompt.trim()) {
      setError("Please upload an image and enter editing instructions.");
      return;
    }
    if (connectionStatus !== "connected") {
      setError("Please connect to your remote inference server first.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGenerated(null);
    setGenerationStatus("Sending to server…");
    startTimer();

    try {
      const res = await fetch("/api/images/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: preview,
          prompt: editingPrompt.trim(),
          baseUrl,
        }),
      });
      const json = await res.json();
      stopTimer();
      if (!res.ok) {
        throw new Error(
          json.error || `Generation failed (${res.status})`
        );
      }
      setGenerated(json.imageBase64);
      setGenerationStatus(null);
    } catch (err) {
      stopTimer();
      setError(
        err instanceof Error ? err.message : "Generation failed."
      );
      setGenerationStatus(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generated) return;
    const link = document.createElement("a");
    link.download = `ai-edited-${Date.now()}.png`;
    link.href = generated;
    link.click();
  };

  const generateDisabled =
    !preview || !editingPrompt.trim() ||
    connectionStatus !== "connected" || isGenerating;

  const seconds = Math.max(0, elapsedSeconds);
  const timerText =
    seconds < 60
      ? `${seconds}s`
      : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border py-6 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Palette className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-main-text">
                AI Image Editor
              </h1>
              <p className="text-xs text-secondary-text">
                Premium AI image-to-image editing studio
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={connectionStatus} />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-4xl mx-auto p-6 space-y-6">
        {/* Connection / settings panel */}
        <ConnectionPanel
          baseUrl={baseUrl}
          setBaseUrl={setBaseUrl}
          connectionStatus={connectionStatus}
          onTest={handleTestConnection}
          onSave={handleSaveConfig}
          onDisconnect={handleDisconnect}
          apiKeyConfigured={apiKeyConfigured}
          isTesting={isTesting}
          isSaving={isSaving}
        />

        {/* Image upload */}
        <FileDropzone
          onFile={handleFile}
          preview={preview}
          dimensions={dimensions}
          fileSize={fileSize}
          onRemove={handleRemoveFile}
        />

        {/* Editing instructions */}
        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-main-text">
                Editing Instructions
              </h2>
              <p className="text-xs text-secondary-text mt-1">
                Describe how you want the image transformed
              </p>
            </div>
          </div>
          <PromptEditor
            value={editingPrompt}
            onChange={setEditingPrompt}
            onClear={() => setEditingPrompt("")}
          />
        </div>

        {/* Generation controls */}
        {preview && (
          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-secondary-text">
                  Qwen edits can take up to several minutes on a free GPU.
                </p>
                {generationStatus && (
                  <p className={`text-sm mt-2 text-main-text ${
                    generationStatus.includes("failed")
                      ? "text-red-400"
                      : "text-primary"
                  }`}>
                    {generationStatus}
                  </p>
                )}
              </div>
              <button
                onClick={handleGenerate}
                className={`flex items-center gap-2 px-4 py-2 rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  isGenerating
                    ? "bg-primary/30 border border-primary text-primary"
                    : "bg-primary text-white hover:bg-primary/90"
                }`}
                disabled={generateDisabled}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Editing…
                  </>
                ) : (
                  <>Generate Edit</>
                )}
              </button>
              {isGenerating && (
                <div className="text-xs text-secondary-text mt-2 text-right">
                  {timerText}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="bg-red-900/30 border border-red-500/40 rounded-md p-4">
            <div className="flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Result workspace */}
        {generated && (
          <ResultPanel
            original={preview}
            generated={generated}
            onDownload={handleDownload}
            onClear={() => setGenerated(null)}
            onRegenerate={handleGenerate}
            isRegenerating={isGenerating}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border p-4 text-center">
        <p className="text-xs text-secondary-text">
          AI Image Editor Studio · Connect to your Kaggle GPU server to edit images
        </p>
      </footer>
    </div>
  );
}
