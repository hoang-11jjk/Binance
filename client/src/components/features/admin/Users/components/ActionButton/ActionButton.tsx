type Props = {
    children: React.ReactNode;
    color?: "orange" | "rose" | "green" | "slate";
};

export default function ActionButton({ children, color = "slate" }: Props) {
    const map: Record<string, string> = {
      orange: "bg-orange-500 hover:bg-orange-600 text-white",
      rose: "bg-rose-500 hover:bg-rose-600 text-white",
      green: "bg-emerald-500 hover:bg-emerald-600 text-white",
      slate: "bg-slate-200 hover:bg-slate-300 text-slate-800",
    };
  return (
    <button
      className={`rounded-md px-3 py-1 text-sm font-semibold transition-colors ${map[color]}`}
    >
      {children}
    </button>
  );
}
