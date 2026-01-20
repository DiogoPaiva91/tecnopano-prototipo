import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Truck,
  Package,
  Users,
  DollarSign,
  Settings,
  Box,
  ClipboardList,
  LogOut,
  QrCode,
  Factory,
  ArrowDownToLine
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Truck, label: "Solicitar Coleta", href: "/coleta/solicitacao" },
  { icon: ArrowDownToLine, label: "Entrada Coleta (QR)", href: "/coleta/entrada" },
  { icon: LayoutDashboard, label: "Galpão Kanban", href: "/galpao" },
  { icon: ClipboardList, label: "Triagem", href: "/separacao" },
  { icon: Factory, label: "Produção", href: "/producao" },
  { icon: Box, label: "Entrada Estoque", href: "/estoque/entrada" },
  // Keeping original links for context, though we are focusing on the flow above
  { icon: Users, label: "Equipe", href: "/equipe" },
  { icon: Settings, label: "Configurações", href: "/configuracoes" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-primary flex items-center gap-2">
          <Box className="h-6 w-6" />
          TECNOPANO
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Gestão 4.0 (Mock)</p>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <button className="flex items-center gap-3 px-4 py-3 w-full text-sm font-medium text-destructive hover:bg-destructive/10 rounded-md transition-colors cursor-pointer">
          <LogOut className="h-5 w-5" />
          Sair do Sistema
        </button>
      </div>
    </div>
  );
}
