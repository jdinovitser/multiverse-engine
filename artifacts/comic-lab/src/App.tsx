import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { LabProvider } from '@/hooks/use-lab';
import { Shell } from '@/components/shell';
import Landing from '@/pages/landing';
import NotFound from '@/pages/not-found';

const Create = lazy(() => import('@/pages/create'));
const Characters = lazy(() => import('@/pages/characters'));
const CharacterDetail = lazy(() => import('@/pages/character-detail'));
const Universe = lazy(() => import('@/pages/universe'));
const Teams = lazy(() => import('@/pages/teams'));
const Matchups = lazy(() => import('@/pages/matchups'));
const Stories = lazy(() => import('@/pages/stories'));
const StoryDetail = lazy(() => import('@/pages/story-detail'));
const Comics = lazy(() => import('@/pages/comics'));
const ComicReader = lazy(() => import('@/pages/comic-reader'));
const Inspiration = lazy(() => import('@/pages/inspiration'));

function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-4">
      <div className="h-4 w-32 animate-pulse rounded bg-muted" />
      <div className="h-14 w-2/3 animate-pulse rounded bg-muted" />
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

function Routes() {
  const [location] = useLocation();
  return (
    <ErrorBoundary resetKey={location}>
      <Suspense fallback={<PageSkeleton />}>
        <div key={location} className="rise">
          <Switch>
            <Route path="/" component={Landing} />
            <Route path="/create" component={Create} />
            <Route path="/characters" component={Characters} />
            <Route path="/characters/:id" component={CharacterDetail} />
            <Route path="/universe" component={Universe} />
            <Route path="/teams" component={Teams} />
            <Route path="/matchups" component={Matchups} />
            <Route path="/stories" component={Stories} />
            <Route path="/stories/:id" component={StoryDetail} />
            <Route path="/comics" component={Comics} />
            <Route path="/comics/:id" component={ComicReader} />
            <Route path="/inspiration" component={Inspiration} />
            <Route component={NotFound} />
          </Switch>
        </div>
      </Suspense>
    </ErrorBoundary>
  );
}

function Layout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}

function App() {
  return (
    <LabProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Layout><Routes /></Layout>
      </WouterRouter>
    </LabProvider>
  );
}

export default App;
