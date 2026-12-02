import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import { LabProvider } from './hooks/use-lab';
import { Shell } from './components/shell';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function mount(path = '/comic-lab/') {
  const location = memoryLocation({ path, record: true });
  render(
    <Router base="/comic-lab" hook={location.hook}>
      <LabProvider><Shell><p>Comic workspace content</p></Shell></LabProvider>
    </Router>,
  );
  return location;
}

function expectNativeNavigation(link: HTMLElement) {
  let intercepted: boolean | undefined;
  document.addEventListener('click', (event) => {
    intercepted = event.defaultPrevented;
    event.preventDefault(); // Observe routing before blocking jsdom's real document navigation.
  }, { once: true });
  fireEvent.click(link, { button: 0 });
  expect(intercepted).toBe(false);
}

const localLinks = [
  ['Comic Studio', '/comics'], ['Create Character', '/create'], ['My Characters', '/characters'],
  ['My Universe', '/universe'], ['Team Builder', '/teams'], ['Matchups', '/matchups'],
  ['Story Studio', '/stories'], ['Inspiration', '/inspiration'],
];

describe('Comic Lab artifact navigation', () => {
  it('names all three apps and keeps their destinations outside the Comic Lab base', () => {
    mount();
    const nav = screen.getByRole('navigation', { name: 'Choose an app' });
    expect(within(nav).getAllByRole('link').map((link) => [
      link.textContent?.replace(/^\d+\s*/, ''), link.getAttribute('href'),
    ])).toEqual([
      ['All apps', '/'], ['What If?', '/explore'],
      ['Make It Weird', '/create'], ['Comic Lab', '/comic-lab/'],
    ]);
    expect(within(nav).getByRole('link', { name: 'Comic Lab' }).getAttribute('aria-current')).toBe('true');
  });

  it.each([
    ['All apps', '/'], ['What If?', '/explore'],
    ['Make It Weird', '/create'], ['Comic Lab', '/comic-lab/'],
  ])('uses native navigation for the %s app link', (name, href) => {
    const location = mount();
    const link = within(screen.getByRole('navigation', { name: 'Choose an app' })).getByRole('link', { name });
    expect(link.getAttribute('href')).toBe(href);
    expectNativeNavigation(link);
    expect(location.history.at(-1)).toBe('/comic-lab/');
  });

  it('keeps Comic Lab tools separate from app switching and base-prefixes all local destinations', () => {
    mount('/comic-lab/characters');
    const tools = screen.getByRole('navigation', { name: 'Comic Lab' });
    expect(within(tools).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]))
      .toEqual(localLinks.map(([name, href]) => [name, `/comic-lab${href}`]));
    expect(screen.queryByRole('link', { name: 'Saved projects' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Activity' })).toBeNull();
  });

  it.each([
    ['/comic-lab/characters', 'My Characters'],
    ['/comic-lab/characters/example', 'My Characters'],
    ['/comic-lab/comics/book-id', 'Comic Studio'],
  ])('marks the correct local tool current at %s', (path, name) => {
    mount(path);
    const tools = screen.getByRole('navigation', { name: 'Comic Lab' });
    const current = within(tools).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current).toEqual([within(tools).getByRole('link', { name })]);
  });

  it('distinguishes the Comic Lab brand home from All apps return links', () => {
    const location = mount('/comic-lab/stories');
    expect(screen.getByTestId('link-home-brand').getAttribute('href')).toBe('/comic-lab/');
    for (const id of ['link-all-apps', 'link-ecosystem']) {
      expect(screen.getByTestId(id).textContent).toContain('All apps');
      expect(screen.getByTestId(id).getAttribute('href')).toBe('/');
      expectNativeNavigation(screen.getByTestId(id));
    }
    fireEvent.click(screen.getByTestId('link-home-brand'));
    expect(location.history.at(-1)).toBe('/comic-lab/');
  });

  it('provides a keyboard-operable mobile menu with an accessible name and controls', async () => {
    mount();
    const user = userEvent.setup();
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(button.getAttribute('aria-controls')!)).toBeNull();
    button.focus();
    await user.keyboard('{Enter}');
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const menu = screen.getByRole('navigation', { name: 'Comic Lab mobile' });
    expect(menu.id).toBe(button.getAttribute('aria-controls'));
    expect(within(menu).getByRole('link', { name: 'Comic Lab home' }).getAttribute('href')).toBe('/comic-lab/');
    expect(within(menu).getByRole('link', { name: 'Comic Lab home' }).getAttribute('aria-current')).toBe('page');
    for (const [name, href] of localLinks) {
      expect(within(menu).getByRole('link', { name }).getAttribute('href')).toBe(`/comic-lab${href}`);
    }
    await user.keyboard(' ');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('navigation', { name: 'Comic Lab mobile' })).toBeNull();
  });

  it.each([['Comic Lab home', '/'], ...localLinks])(
    'closes the mobile menu and stays within the artifact when choosing %s',
    (name, path) => {
      const location = mount('/comic-lab/characters');
      fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
      fireEvent.click(within(screen.getByRole('navigation', { name: 'Comic Lab mobile' })).getByRole('link', { name }));
      expect(location.history.at(-1)).toBe(`/comic-lab${path}`);
      expect(screen.queryByRole('navigation', { name: 'Comic Lab mobile' })).toBeNull();
      expect(screen.getByRole('button', { name: 'Menu' }).getAttribute('aria-expanded')).toBe('false');
    },
  );

  it('keeps the mobile ecosystem return link native and outside the artifact', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const back = within(screen.getByRole('navigation', { name: 'Comic Lab mobile' })).getByRole('link', { name: 'Multiverse Engine' });
    expect(back.getAttribute('href')).toBe('/');
    expectNativeNavigation(back);
  });

  it('preserves the skip-to-content target', () => {
    mount();
    expect(screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href')).toBe('#main');
    expect(screen.getByRole('main').id).toBe('main');
  });
});
