import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CreationBar, creationFocusScroll } from '../components/creation-bar';

test('focused fields scroll clear of the action bar without moving already-visible fields', () => {
  const safe = { top: 112, bottom: 732 };
  assert.equal(creationFocusScroll({ top: 665, bottom: 763 }, safe), 31);
  assert.equal(creationFocusScroll({ top: 799, bottom: 844 }, safe), 112);
  assert.equal(creationFocusScroll({ top: 400, bottom: 500 }, safe), 0);
  assert.equal(creationFocusScroll({ top: 90, bottom: 130 }, safe), -22);
});

test('the visible Create control is a real submit button for its form', () => {
  const html = renderToStaticMarkup(createElement(CreationBar, {
    form: 'character-form',
    label: 'Create character',
  }));
  assert.match(html, /type="submit"/);
  assert.match(html, /form="character-form"/);
  assert.match(html, /Create character/);
  assert.match(html, /Review the preview, then save it/);
  assert.match(html, /aria-describedby="character-form-action-hint"/);
});

test('unavailable creation explains prerequisites and disables submit', () => {
  const html = renderToStaticMarkup(createElement(CreationBar, {
    form: 'comic-form',
    label: 'Create comic book',
    disabled: true,
    hint: 'Choose a character or turn on the starter cast.',
  }));
  assert.match(html, /disabled=""/);
  assert.match(html, /Choose a character or turn on the starter cast/);
});

test('form errors are also visible beside the always-available action', () => {
  const html = renderToStaticMarkup(createElement(CreationBar, {
    form: 'team-form',
    label: 'Create team profile',
    error: 'Choose a leader from the selected members.',
  }));
  assert.match(html, /role="alert"/);
  assert.match(html, /Choose a leader from the selected members/);
});

for (const [page, form] of [
  ['create', 'character-form'], ['comics', 'comic-form'], ['stories', 'story-form'],
  ['teams', 'team-form'], ['matchups', 'encounter-form'],
]) {
  test(`${page} connects its Create bar to the actual submitting form`, () => {
    const source = readFileSync(new URL(`../pages/${page}.tsx`, import.meta.url), 'utf8');
    assert.match(source, new RegExp(`<form id="${form}"[^>]*onSubmit=`));
    assert.ok(source.includes(`<CreationBar form="${form}"`));
    assert.ok(source.includes('e.preventDefault(); generate();'));
  });
}
