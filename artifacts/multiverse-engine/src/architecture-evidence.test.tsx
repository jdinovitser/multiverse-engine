import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { builtInStrategies } from '@workspace/possibility-engine';
import { createWarmup } from '../../../examples/engine-starter/src/warmup';
import {
  architectureSnapshot, phase1Verification, sourceEvidence, sourceExcerpt,
  specificationEvidence, starterEvidence, testSourceEvidence,
} from './lib/architecture-evidence';

describe('source-backed architecture evidence', () => {
  it('counts the real built-in application strategies, not the wider ecosystem', () => {
    expect(Object.keys(builtInStrategies)).toEqual(['what-if', 'make-it-weird']);
    expect(architectureSnapshot.counts).toEqual({ applications: 3, coreConsumers: 2, foundation: 1, starter: 1 });
  });

  it('loads actual contract, runner, registry and both generation adapters', () => {
    expect(sourceEvidence.find(e => e.id === 'contract')?.code).toContain('parseInput(raw: unknown)');
    expect(sourceEvidence.find(e => e.id === 'runner')?.code).toContain('throw new StrategyError');
    expect(sourceEvidence.find(e => e.id === 'registry')?.code).toContain('createStrategyRegistry');
    const adapters = sourceEvidence.find(e => e.id === 'integration')!.code;
    expect(adapters).toContain("'what-if':builtInStrategy");
    expect(adapters).toContain("'make-it-weird':builtInStrategy");
    expect(adapters).toContain('return runStrategy(strategy,raw).output');
  });

  it('fails explicitly if source excerpt markers drift', () => {
    expect(() => sourceExcerpt('different code', 'export interface StrategyDefinition')).toThrow('evidence marker missing');
    expect(() => sourceExcerpt('start but no ending', 'start', 'finish')).toThrow('evidence marker missing');
    expect(sourceExcerpt('before start content finish after', 'start', 'finish')).toBe('start content');
  });

  it('records two matching real starter results with their exact checksum', () => {
    expect(starterEvidence.executions).toBe(2);
    expect(starterEvidence.matching).toBe(true);
    expect(starterEvidence.first).toBe(starterEvidence.second);
    expect(createHash('sha256').update(starterEvidence.first).digest('hex')).toBe(starterEvidence.sha256);
    expect(JSON.parse(starterEvidence.first)).toEqual(createWarmup({ theme: 'lighthouse', count: 1 }, 42));
  });

  it('keeps the starter independent from original app interfaces', () => {
    const code = sourceEvidence.find(e => e.id === 'starter')!.code;
    expect(code).toContain("from '@workspace/possibility-engine/core'");
    expect(code).not.toMatch(/from ['"][^'"]*(?:apps\/|react|@\/)/);
  });

  it('includes actual requirements, design, checklist and architecture steering', () => {
    expect(specificationEvidence).toHaveLength(4);
    for (const item of specificationEvidence) {
      expect(item.path).toMatch(/^\.kiro\//);
      expect(item.text.length).toBeGreaterThan(300);
    }
    expect(specificationEvidence[0].text).toContain('requirements authored in Replit');
    expect(testSourceEvidence.map(e => e.path)).toEqual([
      'packages/possibility-engine/core.test.ts',
      'packages/possibility-engine/skeleton-baseline.test.ts',
    ]);
  });

  it('keeps historic verification dated, internally consistent and qualified', () => {
    expect(phase1Verification.date).toBe('December 2, 2026');
    const counted = phase1Verification.rows.slice(0, 6).reduce((n, row) => n + parseInt(row.result, 10), 0);
    expect(counted).toBe(242);
    expect(counted).toBe(phase1Verification.total);
    expect(phase1Verification.caveat).toContain('historical saved-content verification remains open');
    expect(phase1Verification.caveat).toContain('has not been fired');
  });

  it('ties integrated Phase 2 claims to dated evidence without certifying this migration or a release', () => {
    expect(architectureSnapshot.phase2.upstreamRevision).toBe('ef09570');
    expect(architectureSnapshot.phase2.status).toContain('validation recorded');
    expect(architectureSnapshot.phase2.explanation).toContain('319 passing');
    expect(architectureSnapshot.phase2.explanation).toContain('not fresh migration results');
    expect(architectureSnapshot.phase2.source).toContain('docs/phase-2-validation.md');
    expect(architectureSnapshot.repositoryPublicLinkAuthorized).toBe(true);
    expect(architectureSnapshot.repositoryUrl).toBe('https://github.com/jdinovitser/multiverse-engine');
  });
});
