import { Info, Shapes, History } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

type Item = {
  label: string;
  icon: React.ReactNode;
  path: string;
};

const items: Item[] = [
  { label: "Information", icon: <Info className="h-5 w-5" />, path: "/user/information" },
  { label: "Category", icon: <Shapes className="h-5 w-5" />, path: "/user/categories" },
  { label: "History", icon: <History className="h-5 w-5" />, path: "/user/history" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-13 h-[calc(100vh-3rem)] w-[220px] border-r border-slate-200 bg-slate-50 p-3">
      <div className="space-y-3">
        {items.map((it) => {
          const isActive = location.pathname === it.path;
          
          return (
            <button
              key={it.label}
              onClick={() => navigate(it.path)}
              className={[
                "w-full flex items-center gap-3 rounded-xl px-4 py-3 text-left transition",
                isActive
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-800 border border-indigo-500 hover:bg-indigo-50",
              ].join(" ")}
            >
              <span className={isActive ? "text-white" : "text-indigo-600"}>
                {it.icon}
              </span>
              <span className="text-base font-medium">{it.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
