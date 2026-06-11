import { BellIcon, HomeIcon, LogOutIcon, TargetIcon, UserIcon, ClockIcon } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import LanguageToggle from "./LanguageToggle";

const navItems = [
  { to: "/", labelKey: "nav.home", icon: HomeIcon },
  { to: "/attendance", labelKey: "nav.attendance", icon: ClockIcon },
  { to: "/targets", labelKey: "nav.targets", icon: TargetIcon },
  { to: "/notices", labelKey: "nav.notices", icon: BellIcon },
  { to: "/profile", labelKey: "nav.profile", icon: UserIcon },
];

export default function Layout() {
  const { employee, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  }

  return (
    <div className="flex flex-col min-h-svh bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2">
          <img src="/Nashi_app_logo.png" alt="Nashi Gold" className="h-8 w-8 object-contain" />
          <span className="font-semibold text-sm leading-tight">
            {employee?.name ?? "Nashi Gold"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-muted-foreground hover:text-destructive transition-colors text-sm"
            aria-label={t("common.logout")}
          >
            <LogOutIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-y-auto pb-20 px-4 py-4">
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-10 border-t bg-background/95 backdrop-blur">
        <ul className="flex">
          {navItems.map(({ to, labelKey, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {t(labelKey)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
