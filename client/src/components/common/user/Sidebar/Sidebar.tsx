import { Info, Shapes, History } from "lucide-react";

type Item = {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
};

const items: Item[] = [
  { label: "Information", icon: <Info className="h-5 w-5" />, active: true },
  { label: "Category", icon: <Shapes className="h-5 w-5" /> },
  { label: "History", icon: <History className="h-5 w-5" /> },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-13 h-[calc(100vh-3rem)] w-[220px] border-r border-slate-200 bg-slate-50 p-3">
      <div className="space-y-3">
        {items.map((it) => (
          <button
            key={it.label}
            className={[
              "w-full flex items-center gap-3 rounded-xl px-4 py-3 text-left transition",
              it.active
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-800 border border-indigo-500 hover:bg-indigo-50",
            ].join(" ")}
          >
            <span className={it.active ? "text-white" : "text-indigo-600"}>
              {it.icon}
            </span>
            <span className="text-base font-medium">{it.label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
