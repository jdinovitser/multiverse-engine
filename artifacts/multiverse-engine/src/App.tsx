import { lazy, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppShell } from '@/components/app-shell';
import { StorytellerProvider } from '@/components/storyteller/storyteller-context';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import { applyPrefs, readPrefs } from '@/lib/prefs';

// Declare once: route changes must not create new component identities.
// Aliases below intentionally share the same lazy module.
const WhatIfPage = lazy(() => import('@/pages/what-if'));
const MakeItWeirdPage = lazy(() => import('@/pages/make-it-weird'));
const MadScientistLabPage = lazy(() => import('@/pages/mad-scientist-lab'));
const MultiversePage = lazy(() => import('@/pages/multiverse'));
const HistoryPage = lazy(() => import('@/pages/history'));
const EnginePage = lazy(() => import('@/pages/engine'));

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, refetchOnWindowFocus: true, retry: 1 } } });
if (typeof document !== 'undefined') applyPrefs(readPrefs());

function Router() {
  return (
    <AppShell>
      <RoutedErrorBoundary>
        <Suspense fallback={<div role="status" className="mx-auto max-w-7xl px-5 py-16 text-muted-foreground">Opening your workspace…</div>}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/explore" component={WhatIfPage} />
            <Route path="/what-if" component={WhatIfPage} />
            <Route path="/create" component={MakeItWeirdPage} />
            <Route path="/make-it-weird" component={MakeItWeirdPage} />
            <Route path="/lab" component={MadScientistLabPage} />
            <Route path="/multiverse" component={MultiversePage} />
            <Route path="/saved" component={MultiversePage} />
            <Route path="/history" component={HistoryPage} />
            <Route path="/engine" component={EnginePage} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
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
          <StorytellerProvider>
            <Router />
          </StorytellerProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
