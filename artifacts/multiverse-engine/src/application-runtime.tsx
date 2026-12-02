import { createContext, Suspense, useContext, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Router as WouterRouter, useLocation } from 'wouter';
import { useBrowserLocation, type BrowserLocationHook } from 'wouter/use-browser-location';
import { AppShell } from '@/components/app-shell';
import { ErrorBoundary } from '@/components/error-boundary';
import { StorytellerProvider } from '@/components/storyteller/storyteller-context';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { applicationLocation, navigateApplication, type ApplicationId } from '@/lib/application-entry';
import { applyPrefs, readPrefs } from '@/lib/prefs';
import { activeProject, flushProject, projectSnapshot } from '@/lib/project-sync';

// One instance per document, retained across collection-route transitions.
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, refetchOnWindowFocus: true, retry: 1 } } });
if (typeof document !== 'undefined') applyPrefs(readPrefs());
const NavigationError = createContext<(message: string | null) => void>(() => {});

function useApplicationLocation(application: ApplicationId): ReturnType<BrowserLocationHook> {
  const [pathname] = useBrowserLocation();
  const report = useContext(NavigationError);
  return [applicationLocation(application, pathname), (to, options) => {
    void navigateApplication(to, window.location.origin, {
      currentProject: () => {
        const id = activeProject(application);
        return id && projectSnapshot(id) ? id : null;
      },
      save: flushProject,
      report,
      open: (href, replace) => {
        if (replace) window.location.replace(href);
        else window.location.assign(href);
      },
    }, options?.replace);
  }];
}
const useWhatIfLocation: BrowserLocationHook = () => useApplicationLocation('what-if');
const useWeirdLocation: BrowserLocationHook = () => useApplicationLocation('make-it-weird');

function RoutedContent({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>
    <Suspense fallback={<div role="status" className="mx-auto max-w-7xl px-5 py-16 text-muted-foreground">Opening your workspace…</div>}>
      {children}
    </Suspense>
  </ErrorBoundary>;
}

/** Shared infrastructure only: never import either application or the host router. */
export function ApplicationRuntime({ children, application }: { children: ReactNode; application?: ApplicationId }) {
  const [navigationError, setNavigationError] = useState<string | null>(null);
  return <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <NavigationError.Provider value={setNavigationError}>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}
          hook={application === 'what-if' ? useWhatIfLocation : application === 'make-it-weird' ? useWeirdLocation : undefined}>
          <StorytellerProvider>
            <AppShell>
              {navigationError && <div role="alert" className="mx-auto max-w-7xl px-5 py-4 text-destructive">
                {navigationError} <button type="button" className="underline" onClick={() => setNavigationError(null)}>Dismiss</button>
              </div>}
              <RoutedContent>{children}</RoutedContent>
            </AppShell>
          </StorytellerProvider>
        </WouterRouter>
      </NavigationError.Provider>
      <Toaster />
    </TooltipProvider>
  </QueryClientProvider>;
}
