type ActionButtonColor = "orange" | "rose" | "green" | "slate";

type Props = {
  children: React.ReactNode;
  color?: ActionButtonColor;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
};

export default function ActionButton({
  children,
  color = "slate",
  type = "button",
  disabled = false,
  onClick,
}: Props) {
  const map: Record<ActionButtonColor, string> = {
    orange: "bg-orange-500 hover:bg-orange-600 text-white",
    rose: "bg-rose-500 hover:bg-rose-600 text-white",
    green: "bg-emerald-500 hover:bg-emerald-600 text-white",
    slate: "bg-slate-200 hover:bg-slate-300 text-slate-800",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-md px-3 py-1 text-sm font-semibold transition-colors ${map[color]} ${
        disabled ? "opacity-60 cursor-not-allowed" : ""
      }`}
    >
      {children}
    </button>
  );
}
