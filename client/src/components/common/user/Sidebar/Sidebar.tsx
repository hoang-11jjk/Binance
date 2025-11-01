import { Info, Shapes, History } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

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
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger zone at left edge */}
      <div 
        className="fixed left-0 top-20 h-[calc(100vh-5rem)] w-16 z-50"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        {/* Visual indicator */}
        <div className={`absolute left-0 top-0 h-full w-1 transition-colors ${isOpen ? 'bg-yellow-500/50' : 'bg-yellow-500/10'}`} />
        
        {/* Sidebar that slides in on hover */}
        <aside 
          className={`absolute left-0 top-0 h-full w-60 border-r border-yellow-500/20 bg-gray-900/95 backdrop-blur-md p-4 shadow-2xl transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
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
                  <span className={isActive ? "text-yellow-400" : "text-gray-400"}>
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
