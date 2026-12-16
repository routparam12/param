import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAccordionOpenIndex,
  resolveNextTabIndex,
} from '../src/client/experience-section.js';

test('resolveNextTabIndex handles vertical arrow, horizontal arrow, Home, and End keys with wrap-around', () => {
  assert.equal(resolveNextTabIndex(0, 'ArrowDown', 3), 1);
  assert.equal(resolveNextTabIndex(2, 'ArrowDown', 3), 0);
  assert.equal(resolveNextTabIndex(1, 'ArrowRight', 3), 2);
  assert.equal(resolveNextTabIndex(0, 'ArrowUp', 3), 2);
  assert.equal(resolveNextTabIndex(2, 'ArrowUp', 3), 1);
  assert.equal(resolveNextTabIndex(1, 'ArrowLeft', 3), 0);
  assert.equal(resolveNextTabIndex(2, 'Home', 3), 0);
  assert.equal(resolveNextTabIndex(0, 'End', 3), 2);
  assert.equal(resolveNextTabIndex(1, 'Tab', 3), null);
  assert.equal(resolveNextTabIndex(0, 'ArrowDown', 0), null);
});

test('computeAccordionOpenIndex opens closed items and collapses currently open items', () => {
  assert.equal(computeAccordionOpenIndex(0, 1, 3), 1);
  assert.equal(computeAccordionOpenIndex(1, 1, 3), -1);
  assert.equal(computeAccordionOpenIndex(-1, 2, 3), 2);
  assert.equal(computeAccordionOpenIndex(0, 5, 3), 0);
  assert.equal(computeAccordionOpenIndex(0, 0, 0), -1);
});
