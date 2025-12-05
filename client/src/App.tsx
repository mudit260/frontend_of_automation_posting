import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout/Layout";

// Pages
import Dashboard from "@/pages/Dashboard";
import InstagramPage from "@/pages/Instagram";
import FacebookPage from "@/pages/Facebook";
import LinkedInPage from "@/pages/LinkedIn";
import LogsPage from "@/pages/Logs";
import SettingsPage from "@/pages/Settings";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/instagram" component={InstagramPage} />
        <Route path="/facebook" component={FacebookPage} />
        <Route path="/linkedin" component={LinkedInPage} />
        <Route path="/logs" component={LogsPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
