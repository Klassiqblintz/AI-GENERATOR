type Status = "disconnected" | "connecting" | "connected" | "auth-failed" | "server-unavailable";

const STATUS_LABELS: Record<Status, { label: string; className: string }> = {
  disconnected: { label: "Disconnected", className: "bg-gray-600 text-white" },
  connecting: { label: "Connecting…", className: "bg-cyan text-black" },
  connected: { label: "Connected", className: "bg-primary text-white" },
  "auth-failed": { label: "Authentication Failed", className: "bg-red-600 text-white" },
  "server-unavailable": { label: "Server Unavailable", className: "bg-gray-700 text-white" },
};

export default function StatusBadge({ status }: { status: Status }) {
  const style = STATUS_LABELS[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${style.className}`}>
      {style.label}
    </span>
  );
}
