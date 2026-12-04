import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applicationDestination, applicationLocation, navigateApplication, APPLICATION_ENTRIES, type ApplicationNavigation } from '@workspace/creative-platform-react/lib/application-entry';

test('standalone identity maps only its own entry to its canonical workspace', () => {
  for (const application of ['what-if', 'make-it-weird'] as const) {
    const { path, canonical } = APPLICATION_ENTRIES[application];
    assert.equal(applicationLocation(application, path), canonical);
    assert.equal(applicationLocation(application, path.replace('index.html', '')), canonical);
    assert.equal(applicationLocation(application, '/history'), '/history');
    assert.equal(applicationLocation(application, '/comic-lab/'), '/comic-lab/');
    const other = application === 'what-if' ? 'make-it-weird' : 'what-if';
    assert.equal(applicationLocation(application, APPLICATION_ENTRIES[other].path), APPLICATION_ENTRIES[other].path);
  }
});

test('navigation preserves project queries, encoded inspiration, aliases and fragments', () => {
  const origin = 'https://example.test';
  for (const path of ['/', '/saved?project=abc', '/what-if?inspiration=What%20if%20clouds%20sang%3F', '/comic-lab/comics#shelf', '/lab']) {
    assert.equal(applicationDestination(path, origin).href, origin + path);
  }
});

test('standalone navigation rejects external and executable URL destinations', () => {
  for (const target of ['https://elsewhere.test/', '//elsewhere.test/', 'javascript:alert(1)', 'data:text/html,no']) {
    assert.throws(() => applicationDestination(target, 'https://example.test'));
  }
});

function navigationFixture(save: ApplicationNavigation['save'], id: string | null = 'test-project') {
  const opened: string[] = [], notices: (string | null)[] = [];
  const navigation: ApplicationNavigation = {
    currentProject: () => id, save, report: message => notices.push(message),
    open: (href, replace) => opened.push(`${replace ? 'replace' : 'assign'}:${href}`),
  };
  return { opened, notices, navigation };
}

test('failed saves block document navigation and keep a recovery instruction visible', async () => {
  const fixture = navigationFixture(async id => { assert.equal(id, 'test-project'); return false; });
  await navigateApplication('/multiverse', 'https://example.test', fixture.navigation);
  assert.deepEqual(fixture.opened, []);
  assert.match(fixture.notices[0]!, /could not be saved.*recovery copy/);
});

test('document navigation waits for pending saving, then preserves the requested target', async () => {
  let finish!: (saved: boolean) => void;
  const fixture = navigationFixture(() => new Promise(resolve => { finish = resolve; }));
  const pending = navigateApplication('/multiverse?project=existing', 'https://example.test', fixture.navigation, true);
  assert.deepEqual(fixture.opened, []);
  finish(true);
  await pending;
  assert.deepEqual(fixture.opened, ['replace:https://example.test/multiverse?project=existing']);
  assert.deepEqual(fixture.notices, [null]);
});

test('unexpected saving failures do not discard the current document', async () => {
  const fixture = navigationFixture(async () => { throw new Error('Save service unavailable'); });
  await navigateApplication('/history', 'https://example.test', fixture.navigation);
  assert.deepEqual(fixture.opened, []);
  assert.deepEqual(fixture.notices, ['Save service unavailable']);
});

test('an entry without a live project can leave without inventing a save', async () => {
  const fixture = navigationFixture(async () => { assert.fail('There is no project to save'); }, null);
  await navigateApplication('/comic-lab/', 'https://example.test', fixture.navigation);
  assert.deepEqual(fixture.opened, ['assign:https://example.test/comic-lab/']);
});
