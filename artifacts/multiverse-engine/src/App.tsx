import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppShell } from '@/components/app-shell';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import WhatIfPage from '@/pages/what-if';
import MakeItWeirdPage from '@/pages/make-it-weird';
import SavedPage from '@/pages/saved';
import EnginePage from '@/pages/engine';
import { applyPrefs, readPrefs } from '@/lib/prefs';

const queryClient = new QueryClient();
if (typeof document !== 'undefined') applyPrefs(readPrefs());

function Router() {
  return (
    <AppShell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/what-if" component={WhatIfPage} />
          <Route path="/make-it-weird" component={MakeItWeirdPage} />
          <Route path="/saved" component={SavedPage} />
          <Route path="/engine" component={EnginePage} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </AppShell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
