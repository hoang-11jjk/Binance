
type Props = {
  status: 'Active' | 'Deactivate';
};
  
export default function StatusBadge({ status }: Props) {
  const active = status === 'Active';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium
        ${
          active
            ? "bg-emerald-100 text-emerald-700"
            : "bg-rose-100 text-rose-700"
        }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />
      {active ? "Active" : "Deactivate"}
    </span>
  );
}
