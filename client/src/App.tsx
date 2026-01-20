import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MockFlowProvider } from "@/context/MockFlowContext";
import { AppLayout } from "@/components/layout/AppLayout";

// Pages
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Team from "@/pages/Team";

// New Flow Pages
import SolicitacaoColeta from "@/pages/coleta/SolicitacaoColeta";
import EntradaColeta from "@/pages/coleta/EntradaColeta";
import GalpaoPainel from "@/pages/galpao/GalpaoPainel";
import Separacao from "@/pages/processo/Separacao";
import Producao from "@/pages/processo/Producao";
import EstoqueEntrada from "@/pages/estoque/EstoqueEntrada";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/equipe" component={Team} />
        
        {/* Tecnopano 4.0 Flow Routes */}
        <Route path="/coleta/solicitacao" component={SolicitacaoColeta} />
        <Route path="/coleta/entrada" component={EntradaColeta} />
        <Route path="/galpao" component={GalpaoPainel} />
        <Route path="/separacao" component={Separacao} />
        <Route path="/producao" component={Producao} />
        <Route path="/estoque/entrada" component={EstoqueEntrada} />

        {/* Fallbacks */}
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MockFlowProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </MockFlowProvider>
    </QueryClientProvider>
  );
}

export default App;
