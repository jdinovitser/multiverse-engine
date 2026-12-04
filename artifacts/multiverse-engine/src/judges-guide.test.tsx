import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import JudgesGuidePage from './pages/judges-guide';
import { AppShell } from '@workspace/creative-platform-react/components/app-shell';
import { GUIDE_SECTIONS } from './components/judges-guide/guide-progress';
import { judgingApplications, judgingCriteria, submissionStory } from './lib/judging-content';
import { architectureSnapshot, starterEvidence } from './lib/architecture-evidence';
import { createUmbrellaSample } from './lib/judging-samples';
import demoScript from '../../../docs/demo-script-engine-first.md?raw';
import routeSource from './App.tsx?raw';
import guideHtml from '../judge-guide.html?raw';

let readingOffset = 0;
const originalScroll = Element.prototype.scrollIntoView;
beforeEach(() => {
  readingOffset = 0;
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const index = GUIDE_SECTIONS.findIndex(s => s.id === this.id);
    const top = index < 0 ? 0 : index * 1000 - readingOffset;
    return { x: 0, y: top, top, bottom: top + 800, left: 0, right: 1000, width: 1000, height: 800, toJSON: () => ({}) };
  });
});
afterEach(() => {
  cleanup();
  Element.prototype.scrollIntoView = originalScroll;
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function mount(path = '/judges-guide') {
  const location = memoryLocation({ path });
  return render(<Router hook={location.hook}><AppShell><JudgesGuidePage /></AppShell></Router>);
}

describe('official judges’ guide', () => {
  it('leads with the foundation and provides a 3–4 minute quick path', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('WELCOME TO THE MULTIVERSE ENGINE');
    expect(screen.getByText(submissionStory.position)).toBeTruthy();
    expect(screen.getByText(/quick path 3–4 minutes/)).toBeTruthy();
    expect(within(screen.getByRole('navigation', { name: 'Quick path' })).getAllByRole('link')).toHaveLength(3);
    expect(judgingApplications).toHaveLength(architectureSnapshot.counts.applications);
    expect(judgingApplications.filter(a => a.consumesCore)).toHaveLength(architectureSnapshot.counts.coreConsumers);
  });

  it('shows each app’s real steps, features and launch destination through keyboard tabs', () => {
    mount();
    for (const app of judgingApplications) {
      fireEvent.click(screen.getByTestId(`tab-app-${app.id}`));
      expect(screen.getByTestId(`link-launch-${app.id}`).getAttribute('href')).toBe(app.href);
      for (const feature of app.features) expect(screen.getByText(feature)).toBeTruthy();
      expect(screen.getByText(app.steps[0])).toBeTruthy();
    }
    const comicTab = screen.getByTestId('tab-app-comic-lab');
    fireEvent.keyDown(comicTab, { key: 'ArrowLeft' });
    expect(screen.getByTestId('tab-app-make-it-weird').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(screen.getByTestId('tab-app-make-it-weird'));
  });

  it('labels Comic Lab as independent and uses a native cross-artifact link', () => {
    mount();
    fireEvent.click(screen.getByTestId('tab-app-comic-lab'));
    expect(screen.getByTestId('status-core-comic-lab').textContent).toContain('not a Possibility Engine consumer');
    expect(screen.getByTestId('link-launch-comic-lab').tagName).toBe('A');
    expect(screen.getByText(judgingApplications[2].boundary).textContent).toContain('Browser-only saves');
  });

  it('runs a real three-concept umbrella sample without writing user data', () => {
    const write = vi.spyOn(Storage.prototype, 'setItem');
    mount();
    const actual = createUmbrellaSample();
    expect(within(screen.getByRole('list', { name: 'Generated invention concepts' })).getAllByRole('button')).toHaveLength(3);
    actual.forEach((p, i) => expect(screen.getByTestId(`text-sample-title-${i}`).textContent).toBe(p.title));
    const walking = actual.findIndex(p => p.title === 'The Walking Umbrella');
    expect(walking).toBeGreaterThanOrEqual(0);
    fireEvent.click(screen.getByTestId(`button-select-sample-${walking}`));
    const original = screen.getByTestId('text-sample-original').textContent;
    fireEvent.click(screen.getByTestId('button-sample-variation'));
    expect(screen.getByTestId('text-sample-variation').textContent).toContain('rewind its last action by ten seconds');
    expect(screen.getByTestId('text-sample-original').textContent).toBe(original);
    expect(write).not.toHaveBeenCalled();
  });

  it('clears an old variation when a different original is selected', () => {
    mount();
    fireEvent.click(screen.getByTestId('button-sample-variation'));
    expect(screen.getByTestId('text-sample-variation')).toBeTruthy();
    fireEvent.click(screen.getByTestId('button-select-sample-1'));
    expect(screen.queryByTestId('text-sample-variation')).toBeNull();
    expect(screen.getByTestId('button-select-sample-1').getAttribute('aria-pressed')).toBe('true');
  });

  it('uses the same exact attribution and dated Phase 2 status as Architecture', () => {
    mount();
    expect(screen.getByTestId('text-guide-attribution').textContent).toBe(architectureSnapshot.attribution);
    expect(screen.getByTestId('status-phase2').textContent).toContain(architectureSnapshot.phase2.status);
    expect(screen.getByTestId('status-phase2').textContent).toContain('not fresh migration results');
    expect(screen.getAllByTestId(/^step-kiro-/)).toHaveLength(6);
  });

  it('reuses real recorded starter output and keeps historical verification separate', () => {
    mount();
    expect(screen.getByTestId('code-starter-run-1').textContent).toBe(starterEvidence.first);
    expect(screen.getByTestId('code-starter-run-2').textContent).toBe(starterEvidence.second);
    expect(screen.getByTestId('current-showcase-verification').textContent).toContain('74 targeted checks');
    expect(screen.getByTestId('text-verification-total').textContent).toContain('242');
    expect(screen.getByTestId('latest-guide-verification').textContent).toContain('78 component');
  });

  it('updates reading-position progress from actual section geometry', async () => {
    mount();
    expect(screen.getByTestId('link-progress-start').getAttribute('aria-current')).toBe('step');
    readingOffset = 3000;
    fireEvent.scroll(window);
    await waitFor(() => expect(screen.getByTestId('link-progress-kiro').getAttribute('aria-current')).toBe('step'));
    expect(screen.getByTestId('bar-progress').textContent).toContain("Kiro's role");
  });

  it('moves quick navigation to real sections with accessible heading focus', () => {
    mount();
    fireEvent.click(screen.getByTestId('link-quick-foundation'));
    expect(window.location.hash).toBe('#foundation');
    expect(document.activeElement?.id).toBe('foundation-title');
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });

  it('renders all five criteria with evidence links but no self-assigned scores', () => {
    mount();
    expect(screen.getAllByTestId(/^card-criterion-/)).toHaveLength(5);
    judgingCriteria.forEach((c, i) => {
      expect(screen.getByTestId(`card-criterion-${i + 1}`).textContent).toContain(c.title.toUpperCase());
      expect(document.querySelector(c.href)).not.toBeNull();
    });
  });

  it('opens real app-entry evidence and provides valid unique fragment targets', () => {
    const { container } = mount();
    const summary = screen.getByTestId('toggle-extra-evidence-0');
    fireEvent.click(summary);
    expect(summary.closest('details')?.open).toBe(true);
    expect(screen.getByLabelText('Contents of apps/what-if/src/main.tsx').textContent).toContain('application="what-if"');
    for (const a of container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      expect(document.getElementById(a.hash.slice(1)), a.hash).not.toBeNull();
    }
    const ids = [...container.querySelectorAll('[id]')].map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(screen.getAllByRole('main')).toHaveLength(1);
  });

  it('links the public repository without claiming source/deployment sync or a published video', () => {
    const { container } = mount();
    expect(screen.getByTestId('status-demo').textContent).toContain(submissionStory.demo.status);
    expect(screen.getByTestId('status-repository').textContent).toContain('Source synchronization, deployment');
    expect(screen.getByTestId('status-demo').textContent).toContain('2:50 narrated demo');
    expect(submissionStory.demo.available).toBe(false);
    expect(container.textContent).not.toMatch(/repository is private|has not yet validated Phase 2|unmerged, validation pending|demo scripted, not recorded/i);
    expect(screen.getByTestId('panel-attribution-kiro').textContent).toContain('Phase 2 causal branching');
    expect(screen.getByTestId('panel-attribution-replit').textContent).toContain('validated the Phase 2 integration');
    expect(container.querySelector('a[href*="github.com"]')?.getAttribute('href')).toBe(architectureSnapshot.repositoryUrl);
    expect(container.querySelector('a[href*="youtube.com"], a[href="#"]')).toBeNull();
    expect(screen.queryByRole('button', { name: /play video/i })).toBeNull();
  });

  it('preserves the original route and gives the HTML alias the same platform context', () => {
    mount('/judge-guide.html');
    expect(screen.getByTestId('link-platform-judges-guide').getAttribute('aria-current')).toBe('page');
    expect(screen.queryByRole('navigation', { name: /Shared workspace/ })).toBeNull();
    expect(routeSource).toContain('<Route path="/judges-guide" component={JudgesGuidePage}');
    expect(routeSource).toContain('<Route path="/judge-guide.html" component={JudgesGuidePage}');
    expect(guideHtml).toContain('src="/src/judge-guide-main.tsx"');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('separate engine');
  });

  it('keeps the future demo’s literal evidence and contribution claims aligned', () => {
    expect(demoScript).toContain(architectureSnapshot.attribution);
    expect(demoScript).toContain(architectureSnapshot.phase2.status);
    expect(demoScript).toContain(JSON.parse(starterEvidence.first).output.exercises[0].prompt);
    expect(demoScript).toContain(submissionStory.promise);
    expect(demoScript).toContain('judging-content.ts');
  });
});
