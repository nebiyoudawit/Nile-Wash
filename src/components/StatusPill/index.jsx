import { STATUS_CONFIG } from "../StatusDropdown";

export function StatusPill({ status, size = "md" }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.new;

  const sizeClasses =
    size === "sm"
      ? { padding: "px-2.5 py-0.5", text: "text-[10px]" }
      : size === "lg"
        ? { padding: "px-4 py-2", text: "text-sm" }
        : { padding: "px-3 py-1", text: "text-xs" };

  return (
    <span
      className={`inline-flex items-center ${sizeClasses.padding} rounded-full font-semibold uppercase tracking-wider ${sizeClasses.text}`}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        border: `1px solid ${config.border}`,
      }}
    >
      <span>{config.label}</span>
    </span>
  );
}
