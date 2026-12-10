import assert from 'node:assert/strict';
import test from 'node:test';
import { FACEBOOK_POOL, getPoolEmail } from './email-sequences/facebook-pool';
import { rotationEmailIndexes, rotationPassComplete } from './facebook-rotation';

const POOL = FACEBOOK_POOL.length;

test('facebook rotation is one pass of 9 emails', () => {
  assert.equal(POOL, 9);
});

test('scheduler walks the pool once and does not wrap', () => {
  assert.deepEqual(rotationEmailIndexes(null, 3, POOL), [0, 1, 2]);
  assert.deepEqual(rotationEmailIndexes(-1, 3, POOL), [0, 1, 2]);
  assert.deepEqual(rotationEmailIndexes(0, 3, POOL), [1, 2, 3]);
  assert.deepEqual(rotationEmailIndexes(6, 3, POOL), [7, 8]);
  assert.deepEqual(rotationEmailIndexes(7, 3, POOL), [8]);
  assert.deepEqual(rotationEmailIndexes(8, 3, POOL), []);
  assert.deepEqual(rotationEmailIndexes(9, 3, POOL), []);
  assert.deepEqual(rotationEmailIndexes(15, 3, POOL), []);
});

test('a finished pass is detected from the last scheduled index', () => {
  assert.equal(rotationPassComplete(8, POOL), true);
  assert.equal(rotationPassComplete(7, POOL), false);
});

test('already queued indexes still map to a template', () => {
  assert.equal(getPoolEmail(9).subject, getPoolEmail(0).subject);
  assert.equal(getPoolEmail(8).subject, FACEBOOK_POOL[8].subject);
});
