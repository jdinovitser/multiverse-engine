import { lazy } from 'react';
import { Route, Switch } from 'wouter';
import { ApplicationRuntime } from '@workspace/creative-platform-react/application-runtime';
import NotFound from './pages/not-found';
import Home from './pages/home';

// Compatibility modules keep alias routes on the same stable lazy identity.
const WhatIfPage = lazy(() => import('./pages/what-if'));
const MakeItWeirdPage = lazy(() => import('./pages/make-it-weird'));
const MadScientistLabPage = lazy(() => import('./pages/mad-scientist-lab'));
const MultiversePage = lazy(() => import('./pages/multiverse'));
const HistoryPage = lazy(() => import('./pages/history'));
const EnginePage = lazy(() => import('./pages/engine'));
const ArchitecturePage = lazy(() => import('./pages/architecture'));
const JudgesGuidePage = lazy(() => import('./pages/judges-guide'));

export default function App() {
  return <ApplicationRuntime>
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
      <Route path="/architecture" component={ArchitecturePage} />
      <Route path="/judges-guide" component={JudgesGuidePage} />
      <Route path="/judge-guide.html" component={JudgesGuidePage} />
      <Route component={NotFound} />
    </Switch>
  </ApplicationRuntime>;
}
