import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildConfirmQuery,
  confirmButtonLabel,
  confirmErrorPath,
  confirmHeading,
  confirmSuccessPath,
  hasConfirmSecret,
  isEmailOtpType,
  sanitizeNextPath,
  shouldVerifyOnGet,
  signedInRedirectPath,
} from './auth-confirm';

test('GET confirmation never consumes the one-time token', () => {
  assert.equal(shouldVerifyOnGet(), false);
});

test('already signed-in visitors go to the dashboard', () => {
  assert.equal(signedInRedirectPath(), '/dashboard');
});

test('failed confirmation uses the friendly error path', () => {
  assert.equal(confirmErrorPath(), '/auth/error');
});

test('signup confirmation copy stays scanner-safe and branded', () => {
  assert.equal(confirmHeading('signup'), 'Confirm your email');
  assert.equal(confirmButtonLabel('signup'), 'Confirm & Continue');
  assert.equal(confirmHeading('recovery'), 'Confirm password reset');
});

test('success path prefers reset-password for recovery links', () => {
  assert.equal(confirmSuccessPath(null, 'signup'), '/dashboard');
  assert.equal(confirmSuccessPath('/reset-password', 'signup'), '/reset-password');
  assert.equal(confirmSuccessPath(null, 'recovery'), '/reset-password');
  assert.equal(confirmSuccessPath('https://evil.example', 'signup'), '/dashboard');
  assert.equal(sanitizeNextPath('//evil.example'), null);
});

test('confirm query keeps token_hash, type, and next without verifying', () => {
  assert.equal(
    buildConfirmQuery({
      tokenHash: 'abc',
      type: 'signup',
      next: '/dashboard',
    }),
    '/auth/confirm?token_hash=abc&type=signup&next=%2Fdashboard',
  );
  assert.equal(hasConfirmSecret('abc', null), true);
  assert.equal(hasConfirmSecret(null, 'pkce-code'), true);
  assert.equal(hasConfirmSecret('  ', ''), false);
  assert.equal(isEmailOtpType('signup'), true);
  assert.equal(isEmailOtpType('not-a-type'), false);
});
