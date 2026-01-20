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
      <div className="p-6 border-b border-sidebar-border flex justify-center">
        <div className="bg-zinc-900 w-full p-4 rounded-xl shadow-inner border border-zinc-800 flex justify-center items-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950 opacity-100"></div>
          {/* Subtle red glow on hover */}
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 blur transition-opacity duration-500"></div>
          <img src="/src/assets/logo.png" alt="Tecnopano" className="w-40 h-auto relative z-10 transition-transform duration-300 group-hover:scale-105" />
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-all cursor-pointer",
                  isActive
                    ? "bg-gradient-to-r from-[#FF073A] to-[#B20028] text-white shadow-md"
                    : "text-sidebar-foreground hover:bg-gradient-to-r hover:from-[#FF073A] hover:to-[#B20028] hover:text-white"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-muted-foreground group-hover:text-white")} />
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
