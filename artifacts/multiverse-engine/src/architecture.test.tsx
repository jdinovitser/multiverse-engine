import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import ArchitecturePage from './pages/architecture';
import JudgesGuidePage from './pages/judges-guide';
import { AppShell } from '@workspace/creative-platform-react/components/app-shell';
import { starterEvidence } from './lib/architecture-evidence';

const originalScroll = Element.prototype.scrollIntoView;
beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
});
afterEach(() => {
  cleanup();
  Element.prototype.scrollIntoView = originalScroll;
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function mount(guide = false) {
  const location = memoryLocation({ path: guide ? '/judges-guide' : '/architecture', record: true });
  const view = render(<Router hook={location.hook}><AppShell>{guide ? <JudgesGuidePage /> : <ArchitecturePage />}</AppShell></Router>);
  return { ...view, location };
}

describe('public architecture showcase', () => {
  it('leads with the engine and separates three flagship apps from actual consumers', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('THE ENGINE');
    const metrics = screen.getAllByTestId(/^metric-/);
    expect(metrics).toHaveLength(3);
    expect(metrics.map(m => m.querySelector('dd > span')?.textContent)).toEqual(['3', '1', '1']);
    expect(metrics[0].textContent).toContain('equally important flagship applications');
    expect(screen.getByTestId('link-explore-architecture').getAttribute('href')).toBe('#diagram');
    expect(document.title).toContain('Architecture');
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content')).toContain('Architecture');
  });

  it('connects only the two apps and independent starter to the core', () => {
    const { container } = mount();
    const consumers = screen.getByRole('list', { name: 'Consumers of the Possibility Engine' });
    expect(within(consumers).getAllByRole('button')).toHaveLength(3);
    const targets = [...container.querySelectorAll('[data-from="engine"]')].map(e => e.getAttribute('data-to'));
    expect(targets).toEqual(['whatif', 'weird', 'starter']);
    expect(targets).not.toContain('comic');
    expect(targets).not.toContain('kiro');
  });

  it('reveals selected component details and updates pressed states', async () => {
    mount();
    const user = userEvent.setup();
    const panel = screen.getByTestId('panel-diagram-detail');
    const whatif = screen.getByTestId('node-whatif');
    whatif.focus();
    await user.keyboard('{Enter}');
    expect(whatif.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('node-run').getAttribute('aria-pressed')).toBe('false');
    expect(within(panel).getByRole('heading').textContent).toBe('What If?');
    fireEvent.click(screen.getByTestId('node-comic'));
    expect(panel.textContent).toContain('does not consume the shared runner');
    fireEvent.click(screen.getByTestId('node-kiro'));
    expect(panel.textContent).toContain('Nothing in the running applications imports or calls Kiro');
  });

  it('supports keyboard source tabs and actual specification disclosures', () => {
    mount();
    const selected = screen.getByRole('tab', { selected: true });
    fireEvent.keyDown(selected, { key: 'ArrowRight' });
    expect(screen.getByTestId('tab-source-runner').getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toContain('runStrategy');
    expect(document.activeElement).toBe(screen.getByTestId('tab-source-runner'));
    const summary = screen.getByTestId('toggle-spec-requirements');
    fireEvent.click(summary);
    expect(summary.closest('details')?.open).toBe(true);
    expect(screen.getByLabelText('Contents of .kiro/specs/skeleton-foundation/requirements.md').textContent).toContain('requirements authored in Replit');
  });

  it('shows actual recorded output twice instead of a fake live command', () => {
    mount();
    expect(screen.getByTestId('text-starter-command').textContent).toBe(starterEvidence.command);
    expect(screen.getByTestId('code-starter-run-1').textContent).toBe(starterEvidence.first);
    expect(screen.getByTestId('code-starter-run-2').textContent).toBe(starterEvidence.second);
    expect(screen.queryByRole('button', { name: /^run(?: command| example)?$/i })).toBeNull();
  });

  it('qualifies integrated Phase 2, historical results and the public repository revision', () => {
    const { container } = mount();
    const phase2 = screen.getByTestId('status-phase2').textContent;
    expect(phase2).toContain('validation recorded');
    expect(phase2).toContain('not fresh migration results');
    expect(phase2).toContain('ef09570');
    expect(screen.getByTestId('text-verification-total').textContent).toContain('242');
    expect(screen.getByTestId('text-repo-private').textContent).toContain('source synchronization and deployment are separate');
    expect(container.querySelector('a[href*="github.com"]')?.getAttribute('href')).toBe('https://github.com/jdinovitser/multiverse-engine');
    const report = screen.getByTestId('toggle-verification-report');
    fireEvent.click(report);
    expect(report.closest('details')?.open).toBe(true);
    expect(screen.getByLabelText('Contents of docs/phase-1-validation.md').textContent).toContain('Historical-browser limitation');
  });

  it('keeps platform navigation separate and omits creative workspace tools', () => {
    mount();
    const apps = screen.getByRole('navigation', { name: 'Choose an app' });
    expect(within(apps).getAllByRole('link')).toHaveLength(4);
    const platform = screen.getByRole('navigation', { name: 'Platform' });
    expect(within(platform).getByRole('link', { name: 'Architecture' }).getAttribute('aria-current')).toBe('page');
    expect(screen.queryByRole('navigation', { name: /Shared workspace/ })).toBeNull();
  });

  it('opens mobile platform navigation without mixing it into the app switcher', async () => {
    const { location } = mount(true);
    await userEvent.setup().click(screen.getByTestId('button-menu'));
    const mobile = screen.getByTestId('link-mobile-platform-architecture');
    fireEvent.click(mobile);
    expect(location.history.at(-1)).toBe('/architecture');
    expect(screen.queryByTestId('link-mobile-platform-architecture')).toBeNull();
  });

  it('scrolls to a requested evidence fragment after lazy page content mounts', () => {
    window.history.replaceState(null, '', '/architecture#starter');
    mount();
    const target = document.getElementById('starter')!;
    expect(target.scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
  });

  it('restores previous metadata when leaving a platform page', () => {
    const originalTitle = document.title;
    const originalOG = document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? null;
    const view = mount(true);
    expect(document.title).toContain("Judges' Guide");
    view.unmount();
    expect(document.title).toBe(originalTitle);
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? null).toBe(originalOG);
  });
});
