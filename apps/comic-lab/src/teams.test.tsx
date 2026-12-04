import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import { LabProvider } from './hooks/use-lab';
import Teams from './pages/teams';
import { emptyInput, newLab } from './lib/models';
import { generateCharacter, generateTeam } from './lib/engine';
import { loadLab, putCharacter, saveLab, STORAGE_KEY } from './lib/storage';

beforeEach(() => { vi.spyOn(window, 'scrollBy').mockImplementation(() => {}); });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear(); // Isolated jsdom storage, never the user's browser.
});

function seed() {
  const character = generateCharacter({ ...emptyInput(), name: 'Archive Keeper', category: 'Hero', concept: 'Hears book echoes but cannot alter the past.' }, 71);
  const previous = generateTeam({ name: 'Existing Keepers', description: '', objective: '', members: [{ characterId: character.id, role: 'Keeper' }], leaderId: character.id }, [character]);
  const initial = putCharacter(newLab(), character, 'Fixture');
  saveLab(localStorage, { ...initial, teams: [previous] }, 0);
  return { character, previous };
}

function mount() {
  const location = memoryLocation({ path: '/comic-lab/teams' });
  return render(<Router base="/comic-lab" hook={location.hook}><LabProvider><Teams /></LabProvider></Router>);
}

async function createDraft(characterId: string) {
  const user = userEvent.setup();
  await user.click(screen.getByTestId('button-new-team'));
  await user.type(screen.getByTestId('input-team-name'), 'Lantern Crew');
  await user.click(screen.getByTestId(`checkbox-member-${characterId}`));
  await user.click(screen.getByTestId(`radio-leader-${characterId}`));
  await user.click(screen.getByTestId('button-generate-team'));
  expect(screen.getByTestId('button-save-team').hasAttribute('disabled')).toBe(false);
  return user;
}

it('saves a generated team, preserves existing work and reloads it from real browser storage', async () => {
  const { character, previous } = seed();
  const mounted = mount();
  const user = await createDraft(character.id);
  await user.click(screen.getByTestId('button-save-team'));
  expect(screen.getByText('Team saved.')).toBeTruthy();
  const saved = loadLab(localStorage).data;
  expect(saved.teams).toHaveLength(2);
  expect(saved.teams.find(t => t.id === previous.id)).toEqual(previous);
  const created = saved.teams.find(t => t.name === 'Lantern Crew')!;
  expect(created.leaderId).toBe(character.id);
  expect(created.members.map(m => m.characterId)).toEqual([character.id]);
  mounted.unmount();
  mount();
  expect(screen.getByTestId(`button-team-${created.id}`)).toBeTruthy();
  await user.click(screen.getByTestId(`button-team-${created.id}`));
  expect(screen.getByTestId('link-team-comic').getAttribute('href')).toBe(`/comic-lab/comics?team=${created.id}`);
});

it('keeps the team draft and original stored universe when the write fails', async () => {
  const { character } = seed();
  mount();
  const user = await createDraft(character.id);
  const before = localStorage.getItem(STORAGE_KEY);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded'); });
  await user.click(screen.getByTestId('button-save-team'));
  expect(screen.getAllByText('Saving failed. Your team draft is still here.').length).toBeGreaterThan(0);
  expect(screen.getByDisplayValue('Lantern Crew')).toBeTruthy();
  expect(screen.getByRole('region', { name: 'Editable team profile' })).toBeTruthy();
  expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
});
