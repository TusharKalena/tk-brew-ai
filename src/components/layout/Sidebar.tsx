import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  Coffee,
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings,
  X,
} from "lucide-react";
import { useAppSettings } from "@/hooks/use-app-settings";
import { APP_VERSION } from "@/services/api/config";
import { initials } from "@/utils/format";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/assistant", label: "Brew Buddy AI", icon: MessageSquare },
  { to: "/orders", label: "Order Intelligence", icon: Package },
  { to: "/evaluation", label: "Evaluation & Analytics", icon: BarChart3 },
  { to: "/knowledge-base", label: "Knowledge Base", icon: BookOpen },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const { isDemo } = useAppSettings();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const content = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-white/10 px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#b8956a]">
          <Coffee className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <div className="ml-3 min-w-0">
            <p className="truncate text-sm font-semibold text-white">Daily Brew AI</p>
            <p className="truncate text-[10px] text-white/50">Support Platform</p>
          </div>
        )}
        {/* mobile close */}
        <button
          className="ml-auto block text-white/60 hover:text-white lg:hidden"
          onClick={onMobileClose}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-0.5 px-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <li key={to}>
                <Link
                  to={to}
                  onClick={onMobileClose}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#b8956a]/20 text-[#b8956a]"
                      : "text-white/70 hover:bg-white/10 hover:text-white",
                    collapsed && "justify-center px-2",
                  )}
                  title={collapsed ? label : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3">
        <div className={cn("flex items-center gap-3", collapsed && "flex-col gap-2")}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b8956a] text-xs font-bold text-white">
            {initials("Support Agent")}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white">Support Agent</p>
              <p className="truncate text-[10px] text-white/50">v{APP_VERSION}</p>
            </div>
          )}
          <span
            className={cn(
              "shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider",
              isDemo ? "bg-blue-500/20 text-blue-300" : "bg-green-500/20 text-green-300",
            )}
          >
            {isDemo ? "Mock" : "Live"}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col",
          "fixed inset-y-0 left-0 z-30 bg-[#3d2817] transition-all duration-300",
          collapsed ? "w-16" : "w-60",
        )}
      >
        {content}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={onMobileClose}>
          <div className="absolute inset-0 bg-black/50" />
        </div>
      )}

      {/* Mobile drawer panel */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-60 bg-[#3d2817] lg:hidden",
          "transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {content}
      </aside>
    </>
  );
}
