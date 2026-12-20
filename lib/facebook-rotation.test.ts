import assert from 'node:assert/strict';
import test from 'node:test';
import { FACEBOOK_POOL, getPoolEmail } from './email-sequences/facebook-pool';
import { rotationEmailIndexes, rotationPassComplete } from './facebook-rotation';

const POOL = FACEBOOK_POOL.length;

test('facebook rotation is one pass of 7 emails', () => {
  assert.equal(POOL, 7);
});

test('scheduler walks the pool once and does not wrap', () => {
  assert.deepEqual(rotationEmailIndexes(null, 3, POOL), [0, 1, 2]);
  assert.deepEqual(rotationEmailIndexes(-1, 3, POOL), [0, 1, 2]);
  assert.deepEqual(rotationEmailIndexes(0, 3, POOL), [1, 2, 3]);
  assert.deepEqual(rotationEmailIndexes(4, 3, POOL), [5, 6]);
  assert.deepEqual(rotationEmailIndexes(5, 3, POOL), [6]);
  assert.deepEqual(rotationEmailIndexes(6, 3, POOL), []);
  assert.deepEqual(rotationEmailIndexes(8, 3, POOL), []);
  assert.deepEqual(rotationEmailIndexes(15, 3, POOL), []);
});

test('a finished pass is detected from the last scheduled index', () => {
  assert.equal(rotationPassComplete(6, POOL), true);
  assert.equal(rotationPassComplete(5, POOL), false);
});

test('retired indexes do not wrap onto a new template', () => {
  assert.equal(getPoolEmail(7), null);
  assert.equal(getPoolEmail(8), null);
  assert.equal(getPoolEmail(6)?.subject, FACEBOOK_POOL[6].subject);
});
