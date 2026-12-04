import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import Home from './pages/home';
import { AppShell } from '@workspace/creative-platform-react/components/app-shell';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  // Only the browser motion API is stubbed; launcher, artwork, showcase and router are real.
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
});

function mount(path = '/', home = false) {
  const location = memoryLocation({ path, record: true });
  render(
    <Router hook={location.hook}>
      <AppShell>{home ? <Home /> : <p>Workspace content</p>}</AppShell>
    </Router>,
  );
  return location;
}

function expectAppLinks(nav: HTMLElement) {
  const links = within(nav).getAllByRole('link');
  expect(links.map((link) => [link.textContent?.replace(/^\d+\s*/, ''), link.getAttribute('href')]))
    .toEqual([
      ['All apps', '/'], ['What If?', '/explore'],
      ['Make It Weird', '/create'], ['Comic Lab', '/comic-lab/'],
    ]);
}

// A router Link also renders <a>, so href/tag checks alone cannot protect artifact boundaries.
function expectNativeNavigation(link: HTMLElement) {
  let intercepted: boolean | undefined;
  const observe = (event: MouseEvent) => {
    intercepted = event.defaultPrevented;
    event.preventDefault(); // Keep jsdom from attempting an actual document navigation.
  };
  document.addEventListener('click', observe, { once: true });
  fireEvent.click(link, { button: 0 });
  expect(intercepted).toBe(false);
}

describe('three-app launcher', () => {
  it('opens with exactly three numbered app entrances, full names and canonical destinations', () => {
    mount('/', true);
    const launcher = screen.getByRole('region', { name: 'Three apps. Choose yours.' });
    const cards = within(launcher).getAllByRole('link');
    expect(cards.map((link) => [link.getAttribute('aria-label'), link.getAttribute('href')]))
      .toEqual([
        ['App 1 — Explore: The What If? Experience', '/explore'],
        ['App 2 — Create: The Make It Weird Experience', '/create'],
        ['App 3 — Comic Lab: The Character and Story Universe', '/comic-lab/'],
      ]);
    for (const [index, label] of ['EXPLORE', 'CREATE', 'COMIC LAB'].entries()) {
      expect(cards[index].textContent).toContain(`APP ${index + 1} — ${label}`);
    }
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Three apps. Choose yours.');
  });

  it('never restores world dashboards, rumors, or the old two-app architecture to the homepage', () => {
    mount('/', true);
    const main = screen.getByRole('main');
    expect(main.textContent).not.toMatch(/doors left ajar|world activity|rumou?rs?|rumou?red worlds|two[- ]app|two experiences/i);
    expect(within(main).queryByRole('link', { name: /saved projects|activity|my multiverse|history/i })).toBeNull();
    expect(screen.queryByRole('navigation', { name: /shared workspace/i })).toBeNull();
    // Keep the real three-app showcase in this check so a legacy diagram below the cards fails too.
    expect(within(main).getByRole('heading', { name: 'The machine behind three apps' })).toBeTruthy();
    expect(main.textContent).toMatch(/Comic Lab.*(?:own|domain).*(?:local|generation|engine)/i);
  });

  it('renders the supplied portal artwork uncropped with positioned, focusable hotspots', async () => {
    mount('/', true);
    const img = screen.getByTestId('img-multiverse-portals') as HTMLImageElement;
    expect(img.getAttribute('src')).toMatch(/images\/multiverse-portals-hero\.webp$/);
    expect([img.getAttribute('width'), img.getAttribute('height'), img.getAttribute('loading')]).toEqual(['1672', '941', 'eager']);
    expect(img.getAttribute('fetchpriority')).toBe('high');
    expect(img.getAttribute('srcset')).toMatch(/hero-mobile\.webp 800w, .*hero\.webp 1672w$/);
    expect(img.getAttribute('sizes')).toContain('100vw');
    expect(img.getAttribute('decoding')).toBe('sync');
    expect(img.className).not.toMatch(/object-cover/);
    const hero = screen.getByTestId('hero-multiverse-portals');
    const spots = ['explore', 'create', 'comic-lab'].map((id) => screen.getByTestId(`link-hero-${id}`));
    for (const spot of spots) expect(spot.parentElement).toBe(hero);
    expect(spots.map(s => s.querySelector('.portal-spot__mobile-name')?.textContent))
      .toEqual(['1 · What If?', '2 · Make It Weird', '3 · Comic Lab']);
    expect(spots.map((s) => s.className.match(/portal-spot--(\w+)/)?.[1])).toEqual(['explore', 'create', 'comic']);
    const user = userEvent.setup();
    spots[0].focus();
    await user.tab();
    expect(document.activeElement).toBe(spots[1]);
    await user.tab();
    expect(document.activeElement).toBe(spots[2]);
  });

  it('uses document navigation for the Comic Lab entrance, not the ecosystem router', () => {
    mount('/', true);
    expectNativeNavigation(screen.getByRole('link', { name: 'App 3 — Comic Lab: The Character and Story Universe' }));
  });

  it.each([
    ['link-hero-explore', '/explore'],
    ['link-hero-create', '/create'],
  ])('routes %s within the ecosystem', (id, destination) => {
    const location = mount('/', true);
    fireEvent.click(screen.getByTestId(id));
    expect(location.history.at(-1)).toBe(destination);
  });
});

describe('homepage engine presentation', () => {
  it('gives every app a sibling position and an equivalent direct connector', () => {
    mount('/', true);
    const nodes = ['explore', 'weird', 'comic'].map((app) => screen.getByTestId(`node-app-${app}`));
    expect(new Set(nodes.map((node) => node.parentElement)).size).toBe(1);
    expect(nodes[0].parentElement?.children.length).toBe(3);
    for (const [index, app] of ['explore', 'weird', 'comic'].entries()) {
      const connector = within(nodes[index]).getByTestId(`connector-${app}`);
      expect(connector.querySelector('path')?.getAttribute('d')).toBe('M10 0V100');
      expect(nodes[index].querySelectorAll('[data-testid^="node-app-"]').length).toBe(0);
    }
  });

  it('presents three named apps with working canonical launch links', () => {
    mount('/', true);
    const showcase = screen.getByTestId('section-engine-showcase');
    for (const name of [/^What If\?$/i, /^Make It Weird$/i, /^Comic Lab$/i]) {
      expect(within(showcase).getByRole('heading', { name })).toBeTruthy();
    }
    for (const [id, href] of [
      ['link-engine-explore', '/explore'],
      ['link-engine-create', '/create'],
      ['link-engine-comic-lab', '/comic-lab/'],
    ]) {
      expect(within(showcase).getByTestId(id).getAttribute('href')).toBe(href);
    }
    expectNativeNavigation(within(showcase).getByTestId('link-engine-comic-lab'));
  });

  it('makes verified Kiro engineering contributions prominent without claiming hook execution', () => {
    mount('/', true);
    const kiro = screen.getByTestId('section-kiro-contributions');
    expect(within(kiro).getByRole('heading', { name: /built with kiro/i })).toBeTruthy();
    for (const name of [/^Specs$/i, /^Steering$/i, /^Kiro Agent$/i, /^Hooks & Testing$/i, /^Documentation$/i]) {
      expect(within(kiro).getByRole('heading', { name })).toBeTruthy();
    }
    expect(kiro.textContent).toMatch(/hook.*configured/i);
    expect(kiro.textContent).toMatch(/(?:not|never).*(?:fired|triggered|run)|hasn.t.*(?:fired|triggered|run)/i);
    expect(kiro.textContent).toMatch(/Replit/);
  });

  it('distinguishes platform relationships from runtime dependencies and removes obsolete image claims', () => {
    mount('/', true);
    const showcase = screen.getByTestId('section-engine-showcase');
    expect(showcase.textContent).toMatch(/not a runtime call graph/i);
    expect(showcase.textContent).toMatch(/What If\?.*Make It Weird.*shared strategy runner/i);
    expect(showcase.textContent).toMatch(/Comic Lab.*own local generation engine/i);
    expect(showcase.textContent).not.toMatch(/Kiro has not been run|no Kiro implementation has been verified|feeds apps 1 and 2 only/i);
    expect(showcase.querySelector('img[src*="engine-machine"]')).toBeNull();
  });

  it('keeps animation disabled when the browser requests reduced motion', () => {
    mount('/', true);
    const toggle = screen.getByTestId('button-toggle-engine-animation') as HTMLButtonElement;
    expect(toggle.disabled).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
  });

  it('allows visitors to pause and resume animation without changing app destinations', async () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })));
    const location = mount('/', true);
    const toggle = screen.getByTestId('button-toggle-engine-animation') as HTMLButtonElement;
    expect(toggle.disabled).toBe(false);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(location.history).toEqual(['/']);
  });

  it('honors the site calm preference even if browser motion is enabled', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    })));
    document.documentElement.classList.add('calm');
    try {
      mount('/', true);
      expect((screen.getByTestId('button-toggle-engine-animation') as HTMLButtonElement).disabled).toBe(true);
    } finally {
      cleanup();
      document.documentElement.classList.remove('calm');
    }
  });
});

describe('ecosystem app navigation', () => {
  it('separates the app switcher from saved-project and activity tools', () => {
    mount('/explore');
    expectAppLinks(screen.getByRole('navigation', { name: 'Choose an app' }));
    const workspace = screen.getByRole('navigation', { name: 'Shared workspace for What If? and Make It Weird' });
    expect(within(workspace).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]))
      .toEqual([['Saved projects', '/multiverse'], ['Activity', '/history']]);
    expect(screen.getByText('App 01 · What If?')).toBeTruthy();
  });

  it.each([
    ['/', 'All apps'],
    ['/explore', 'What If?'], ['/what-if', 'What If?'],
    ['/create', 'Make It Weird'], ['/make-it-weird', 'Make It Weird'], ['/lab', 'Make It Weird'],
  ])('marks only the correct app current at %s', (path, name) => {
    mount(path);
    const nav = screen.getByRole('navigation', { name: 'Choose an app' });
    const current = within(nav).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current).toEqual([within(nav).getByRole('link', { name })]);
  });

  it.each([['/multiverse', 'Saved projects'], ['/saved', 'Saved projects'], ['/history', 'Activity']])(
    'marks %s as a workspace tool, not an app',
    (path, label) => {
      mount(path);
      const apps = screen.getByRole('navigation', { name: 'Choose an app' });
      expect(within(apps).getAllByRole('link').every((link) => !link.hasAttribute('aria-current'))).toBe(true);
      expect(screen.getByRole('link', { name: label }).getAttribute('aria-current')).toBe('page');
    },
  );

  it('keeps simple creator and lab tools inside Make It Weird', () => {
    mount('/lab');
    expect(screen.getByText('App 02 · Make It Weird')).toBeTruthy();
    const tools = screen.getByRole('navigation', { name: /shared workspace/i });
    expect(within(tools).getByRole('link', { name: 'Simple creator' }).getAttribute('href')).toBe('/create');
    expect(within(tools).getByRole('link', { name: 'Mad Scientist Lab' }).getAttribute('href')).toBe('/lab');
    expect(within(tools).getByRole('link', { name: 'Mad Scientist Lab' }).getAttribute('aria-current')).toBe('page');
    expectAppLinks(screen.getByRole('navigation', { name: 'Choose an app' }));
  });

  it('returns to the launcher via All apps', () => {
    const location = mount('/create');
    fireEvent.click(screen.getByRole('link', { name: 'All apps' }));
    expect(location.history.at(-1)).toBe('/');
    expect(screen.queryByRole('navigation', { name: /shared workspace/i })).toBeNull();
  });

  it('uses native Comic Lab navigation in the desktop switcher', () => {
    mount('/explore');
    expectNativeNavigation(screen.getByRole('link', { name: 'Comic Lab' }));
  });

  it('exposes a keyboard-operable, labelled mobile menu with state and controls', async () => {
    mount('/explore');
    const user = userEvent.setup();
    const button = screen.getByRole('button', { name: 'Choose an app' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(button.getAttribute('aria-controls')!)).toBeNull();
    button.focus();
    await user.keyboard('{Enter}');
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Close app menu');
    const menu = document.getElementById(button.getAttribute('aria-controls')!)!;
    expect(menu.getAttribute('aria-label')).toBe('Choose an app');
    expectAppLinks(menu);
    expect(within(menu).getByRole('link', { name: 'What If?' }).getAttribute('aria-current')).toBe('page');
    await user.keyboard(' ');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById('app-menu')).toBeNull();
  });

  it.each([
    ['What If?', '/explore'], ['Make It Weird', '/create'], ['All apps', '/'],
  ])('closes the mobile menu after choosing %s', (name, path) => {
    const location = mount('/history');
    fireEvent.click(screen.getByRole('button', { name: 'Choose an app' }));
    fireEvent.click(within(document.getElementById('app-menu')!).getByRole('link', { name }));
    expect(location.history.at(-1)).toBe(path);
    expect(document.getElementById('app-menu')).toBeNull();
    expect(screen.getByRole('button', { name: 'Choose an app' }).getAttribute('aria-expanded')).toBe('false');
  });

  it('uses native Comic Lab navigation from the mobile menu too', () => {
    mount('/create');
    fireEvent.click(screen.getByRole('button', { name: 'Choose an app' }));
    expectNativeNavigation(within(document.getElementById('app-menu')!).getByRole('link', { name: 'Comic Lab' }));
  });

  it('preserves the skip-to-content target', () => {
    mount('/explore');
    expect(screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href')).toBe('#main');
    expect(screen.getByRole('main').id).toBe('main');
  });
});
