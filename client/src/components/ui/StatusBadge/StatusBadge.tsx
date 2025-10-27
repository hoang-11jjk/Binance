type Status = "Active" | "Deactivate" | "Blocked";

type Props = {
  status: Status;
};

export default function StatusBadge({ status }: Props) {
  const isActive = status === "Active";
  const isBlocked = status === "Blocked";
  const label = isActive ? "Active" : isBlocked ? "Blocked" : "Deactivate";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
        isActive
          ? "bg-emerald-100 text-emerald-700"
          : "bg-rose-100 text-rose-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />
      {label}
    </span>
  );
}
