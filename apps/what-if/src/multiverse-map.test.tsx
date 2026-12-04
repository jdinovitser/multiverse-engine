import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createPortalSession } from '@workspace/creative-platform-react/lib/facility';
import type { ExplorationSession } from '@workspace/creative-platform-react/lib/engine';
import { continueCausally } from './causal';
import { MultiverseMap } from './MultiverseMap';
import { CausalPanel } from './CausalPanel';
import { BranchCompare } from './BranchCompare';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});

const start = () => createPortalSession({ text: 'What if humanity had discovered electricity 500 years earlier?', mode: 'what-if', seed: 42 });

/** The What If? wiring for these two components, without the save service. */
function Harness({ initial, onChange }: { initial: ExplorationSession; onChange?: (s: ExplorationSession) => void }) {
  const [session, setSession] = useState(initial);
  const selected = session.possibilities.find(p => p.id === session.selectedId) ?? null;
  const update = (next: ExplorationSession) => { setSession(next); onChange?.(next); };
  return (
    <div>
      <MultiverseMap session={session} selectedId={session.selectedId ?? null} onSelect={id => update({ ...session, selectedId: id })} />
      {selected && <CausalPanel session={session} world={selected} onSelect={id => update({ ...session, selectedId: id })} onBranch={(category, decision) => update(continueCausally(session, selected.id, category, decision).session)} />}
    </div>
  );
}

describe('What If? multiverse journey', () => {
  it('branches, branches again, returns to an earlier world, explains it and survives a reload', async () => {
    const user = userEvent.setup();
    let latest = start();
    const root = latest.possibilities[0]!;
    const { unmount } = render(<Harness initial={latest} onChange={s => { latest = s; }} />);

    expect(screen.getByTestId('text-causal-status').textContent).toBe('Original world');
    expect(screen.getAllByRole('treeitem')).toHaveLength(3);

    await user.click(screen.getByTestId('button-causal-decision-0'));
    const first = latest.selectedId!;
    expect(first).not.toBe(root.id);
    expect(screen.getByTestId('text-causal-status').textContent).toBe('Cause recorded');
    expect(screen.getByTestId('text-causal-trigger').textContent).toBe(root.decisions[0]);
    expect(screen.getByTestId('text-causal-long-term').textContent).toBe(latest.possibilities.find(p => p.id === first)!.cause!.consequences.longTerm);
    expect(screen.getByTestId(`button-causal-parent-${root.id}`)).toBeTruthy();

    await user.selectOptions(screen.getByTestId('select-causal-category'), 'technology');
    await user.click(screen.getByTestId('button-causal-explore'));
    const second = latest.selectedId!;
    expect(screen.getAllByRole('treeitem')).toHaveLength(5);
    const trail = screen.getByTestId('nav-lineage-trail');
    expect(within(trail).getAllByRole('listitem')).toHaveLength(3);

    await user.click(screen.getByTestId(`node-world-${first}`));
    expect(latest.selectedId).toBe(first);
    expect(screen.getByTestId(`button-causal-child-${second}`)).toBeTruthy();

    await user.type(screen.getByTestId('input-causal-decision'), 'Ban generators for one year');
    await user.click(screen.getByTestId('button-causal-custom'));
    expect(screen.getByTestId('text-causal-trigger').textContent).toBe('Ban generators for one year');
    expect(latest.possibilities).toHaveLength(6);
    expect(JSON.stringify(latest.possibilities.find(p => p.id === root.id))).toBe(JSON.stringify(root));

    await user.click(screen.getByTestId('button-return-origin'));
    expect(latest.selectedId).toBe(root.id);

    unmount();
    const reloaded = JSON.parse(JSON.stringify({ ...latest, selectedId: second })) as ExplorationSession;
    render(<Harness initial={reloaded} />);
    expect(screen.getAllByRole('treeitem')).toHaveLength(6);
    expect(screen.getByTestId('text-causal-status').textContent).toBe('Cause recorded');
    expect(within(screen.getByTestId('nav-lineage-trail')).getAllByRole('listitem')).toHaveLength(3);
  });

  it('moves focus along lineage with arrow keys and offers a list view', async () => {
    let s = start();
    const root = s.possibilities[0]!.id;
    const r = continueCausally(s, root, 'society'); s = r.session;
    render(<Harness initial={s} />);
    const child = screen.getByTestId(`node-world-${r.branchId}`);
    expect(child.getAttribute('aria-selected')).toBe('true');
    child.focus();
    fireEvent.keyDown(child, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(screen.getByTestId(`node-world-${root}`));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(child);
    await userEvent.setup().click(screen.getByTestId('button-list-view'));
    expect(screen.getByTestId('multiverse-list')).toBeTruthy();
    expect(screen.getByTestId(`button-list-world-${r.branchId}`).getAttribute('aria-current')).toBe('true');
  });

  it('shows honest states for empty maps and missing history', () => {
    const s = start();
    render(<MultiverseMap session={{ ...s, possibilities: [] }} selectedId={null} onSelect={() => {}} />);
    expect(screen.getByTestId('text-map-empty')).toBeTruthy();
    cleanup();
    const r = continueCausally(s, s.possibilities[0]!.id, 'culture');
    const orphaned = { ...r.session, possibilities: r.session.possibilities.filter(p => p.id !== s.possibilities[0]!.id) };
    const world = orphaned.possibilities.find(p => p.id === r.branchId)!;
    render(<CausalPanel session={orphaned} world={world} onSelect={() => {}} onBranch={() => {}} />);
    expect(screen.getByTestId('text-causal-status').textContent).toBe('History incomplete');
    expect(screen.getByTestId('text-causal-note').textContent).toMatch(/no longer in this exploration/);
  });

  it('compares sibling timelines and lets you add, remove and step into worlds', async () => {
    const user = userEvent.setup();
    let s = start();
    const root = s.possibilities[0]!.id;
    let r = continueCausally(s, root, 'society', 'Share the power'); s = r.session; const a = r.branchId;
    r = continueCausally(s, root, 'economy', 'Sell the power'); s = r.session; const b = r.branchId;
    const opened: string[] = [];
    render(<BranchCompare session={s} selectedId={b} onSelect={id => opened.push(id)} />);
    expect(screen.getByTestId(`card-compare-${a}`)).toBeTruthy();
    expect(screen.getByTestId(`card-compare-${b}`)).toBeTruthy();
    expect(screen.getByTestId('text-compare-origin').textContent).toContain(s.possibilities[0]!.title);
    expect(within(screen.getByTestId(`card-compare-${a}`)).getByText('Share the power')).toBeTruthy();

    await user.click(screen.getByTestId(`button-compare-pick-${root}`));
    expect(within(screen.getByTestId('grid-compare')).getAllByRole('article')).toHaveLength(3);
    await user.click(screen.getByTestId(`button-compare-pick-${a}`));
    expect(screen.queryByTestId(`card-compare-${a}`)).toBeNull();
    await user.click(screen.getByTestId(`button-compare-pick-${root}`));
    await user.click(screen.getByTestId(`button-compare-pick-${b}`));
    expect(within(screen.getByTestId('grid-compare')).getAllByRole('article')).toHaveLength(2);

    await user.click(screen.getByTestId(`button-compare-open-${root}`));
    expect(opened).toEqual([root]);
    expect((screen.getByTestId(`button-compare-open-${b}`) as HTMLButtonElement).disabled).toBe(true);
  });
});

