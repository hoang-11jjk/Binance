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
    <>
      {/* Hover trigger area - invisible zone at left edge */}
      <div className="fixed left-0 top-20 h-[calc(100vh-5rem)] w-4 z-40 group">
        {/* Sidebar that slides in on hover */}
        <aside className="fixed left-0 top-20 h-[calc(100vh-5rem)] w-60 border-r border-yellow-500/20 bg-gray-900/95 backdrop-blur-md p-4 shadow-2xl -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out">
          <div className="space-y-2">
            {items.map((it) => {
              const isActive = location.pathname === it.path;
              
              return (
                <button
                  key={it.label}
                  onClick={() => navigate(it.path)}
                  className={[
                    "w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-all duration-200",
                    isActive
                      ? "bg-linear-to-r from-yellow-500/20 to-amber-600/20 text-yellow-400 border border-yellow-500/50 shadow-lg shadow-yellow-500/10"
                      : "bg-gray-800/30 text-gray-300 border border-gray-700/50 hover:bg-gray-800/50 hover:border-yellow-500/30 hover:text-yellow-400",
                  ].join(" ")}
                >
                  <span className={isActive ? "text-yellow-400" : "text-gray-400 group-hover:text-yellow-400"}>
                    {it.icon}
                  </span>
                  <span className="text-sm font-medium">{it.label}</span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </>
  );
}
