import {
  LogOut,
  LayoutDashboard,
  FileText,
  Play,
  BarChart2,
  FolderGit2,
  MessageSquare,
  TrendingUp,
  Settings as SettingsIcon,
  HelpCircle,
  Cpu,
  BookOpen
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: { fullName: string; email: string; username: string } | null;
  onLogout: () => void;
  hasResume: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, hasResume }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", prefix: "01", label: "Dashboard", icon: LayoutDashboard },
    { id: "resume", prefix: "02", label: "Resume Upload", icon: FileText, badge: hasResume ? "ACTIVE" : "MISSING" },
    { id: "interview", prefix: "03", label: "Mock Interview", icon: Play },
    { id: "ai_chat", prefix: "04", label: "AI Interview Chat", icon: MessageSquare },
    { id: "report", prefix: "05", label: "Performance Report", icon: BarChart2 },
    { id: "progress", prefix: "06", label: "Interview History", icon: TrendingUp },
    { id: "roadmap", prefix: "07", label: "Learning Roadmap", icon: BookOpen },
    { id: "settings", prefix: "08", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 bg-white/75 dark:bg-slate-950/80 backdrop-blur-md flex flex-col border-r border-slate-200/50 dark:border-slate-800/80 transition-colors duration-200">
      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
          <Cpu className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-100">
            Interview<span className="text-indigo-600 dark:text-indigo-400 font-black">IQ</span>
          </h1>
        </div>
      </div>

      {/* Profile Section */}
      {user && (
        <div className="p-4 mx-3 my-4 rounded-2xl bg-gradient-to-r from-indigo-50/50 to-cyan-50/30 dark:from-indigo-950/20 dark:to-cyan-950/10 border border-slate-100 dark:border-slate-800/50 flex items-center gap-3 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-xs font-bold uppercase ring-2 ring-indigo-100 dark:ring-indigo-950">
            {user.fullName.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-tight truncate leading-none">
              {user.fullName}
            </h4>
            <p className="text-[9px] font-mono text-slate-400 mt-1 truncate">@{user.username}</p>
          </div>
        </div>
      )}

      {/* Main Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium rounded-xl transition-all cursor-pointer relative ${
                isActive
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold border-l-4 border-indigo-600 dark:border-indigo-500"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"}`} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span
                  className={`text-[9px] font-semibold font-mono px-1.5 py-0.5 rounded ${
                    item.badge === "ACTIVE" || item.badge === "FYP_DONE"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Settings & Logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-all text-xs font-semibold rounded-xl shadow-sm cursor-pointer hover:border-red-200 dark:hover:border-red-950/50 hover:text-red-500"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
