"use client";

import StatusBadge from "./StatusBadge";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "auth-failed"
  | "server-unavailable";

export default function ConnectionPanel({
  baseUrl,
  setBaseUrl,
  connectionStatus,
  onTest,
  onSave,
  onDisconnect,
  apiKeyConfigured,
  isTesting,
  isSaving,
}: {
  baseUrl: string;
  setBaseUrl: (url: string) => void;
  connectionStatus: ConnectionStatus;
  onTest: () => void;
  onSave: () => void;
  onDisconnect: () => void;
  apiKeyConfigured: boolean;
  isTesting: boolean;
  isSaving: boolean;
}) {
  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="text-sm text-secondary-text">Connection:</div>
          <StatusBadge status={connectionStatus} />
        </div>
        <button
          onClick={onDisconnect}
          className="text-xs text-red-400 hover:text-red-300 underline"
        >
          Disconnect
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs text-secondary-text mb-1">
            Server Base URL
          </label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://your-kaggle-tunnel.example"
            disabled={connectionStatus === "connected"}
            className="w-full rounded-md border border-border bg-background p-2 text-main-text placeholder:text-secondary-text/60 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={onTest}
            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary/90 disabled:opacity-60"
            disabled={isTesting || connectionStatus === "connected"}
          >
            {isTesting ? "Testing…" : "Test Connection"}
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 bg-secondary-text/10 text-secondary-text text-sm rounded-md hover:bg-secondary-text/20 disabled:opacity-60"
            disabled={isSaving || !baseUrl}
          >
            {isSaving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="mt-3">
        {apiKeyConfigured ? (
          <span className="text-xs text-green-400">
            ✓ API key configured (server-side)
          </span>
        ) : (
          <span className="text-xs text-amber-400">
            No API key found. Set QWEN_API_KEY in .env.local
          </span>
        )}
      </div>
    </div>
  );
}
