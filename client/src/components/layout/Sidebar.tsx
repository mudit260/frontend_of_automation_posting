import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Instagram, 
  Facebook, 
  Linkedin, 
  ScrollText, 
  Settings,
  Hexagon
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Instagram, label: "Instagram", href: "/instagram", color: "text-instagram" },
  { icon: Facebook, label: "Facebook", href: "/facebook", color: "text-facebook" },
  { icon: Linkedin, label: "LinkedIn", href: "/linkedin", color: "text-linkedin" },
  { icon: ScrollText, label: "Logs", href: "/logs" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="fixed inset-y-0 left-0 z-10 w-64 border-r bg-card flex flex-col">
      <div className="h-16 flex items-center px-6 border-b">
        <Hexagon className="w-6 h-6 text-primary fill-primary/20 mr-2" />
        <span className="font-bold text-lg tracking-tight">UniPost</span>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <a 
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <item.icon 
                  className={cn(
                    "w-4 h-4",
                    isActive ? "text-primary" : item.color || "text-muted-foreground"
                  )} 
                />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground">
          <p className="font-semibold mb-1 text-foreground">Pro Tip</p>
          Check your API settings before posting to ensure connectivity.
        </div>
      </div>
    </aside>
  );
}
