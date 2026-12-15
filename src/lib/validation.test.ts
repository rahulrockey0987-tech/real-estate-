import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  sanitizeSafeUrl,
  validateEmailAddress,
  validateEnquiryInput,
  validateMobileNumber,
} from './validation';

test('validateMobileNumber accepts valid Indian and international mobile formats', () => {
  assert.deepEqual(validateMobileNumber('9849012345'), {
    valid: true,
    normalized: '+919849012345',
  });
  assert.deepEqual(validateMobileNumber('+91 98490-12345'), {
    valid: true,
    normalized: '+919849012345',
  });
  assert.deepEqual(validateMobileNumber('09849012345'), {
    valid: true,
    normalized: '+919849012345',
  });
  assert.deepEqual(validateMobileNumber('+1 415 555 2671'), {
    valid: true,
    normalized: '+14155552671',
  });
});

test('validateMobileNumber rejects invalid phone numbers', () => {
  assert.equal(validateMobileNumber('12345').valid, false);
  assert.equal(validateMobileNumber('1234567890').valid, false); // Indian mobile must start 6-9
  assert.equal(validateMobileNumber('+91 1234567890').valid, false);
  assert.equal(validateMobileNumber('abc9849012345').valid, false);
  assert.equal(validateMobileNumber('').valid, false);
});

test('validateEmailAddress validates email formats properly', () => {
  assert.equal(validateEmailAddress('director@hyderabadbuilders.in'), true);
  assert.equal(validateEmailAddress('not-an-email'), false);
  assert.equal(validateEmailAddress('user@domain'), false);
});

test('validateEnquiryInput enforces required fields and consent', () => {
  const invalid = validateEnquiryInput({
    name: 'A',
    company: '',
    mobile: '123',
    email: 'bad',
    projectType: '',
    serviceRequired: '',
    monthlyBudget: '',
    description: 'short',
    marketingConsent: false,
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.company);
  assert.ok(invalid.errors.mobile);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.description);
  assert.ok(invalid.errors.marketingConsent);

  const valid = validateEnquiryInput({
    name: 'Srinivas Reddy',
    company: 'Deccan Heights Infra',
    mobile: '9849012345',
    email: 'srinivas@deccanheights.in',
    projectType: 'High-Rise Residential Apartments',
    serviceRequired: 'Drone Property Videography',
    monthlyBudget: '₹1,00,000 – ₹2,50,000 / month (excluding ad spend)',
    description: 'Launching a 3 BHK gated tower near Kokapet in Q3 and need complete digital ads.',
    marketingConsent: true,
  });

  assert.equal(valid.valid, true);
  assert.equal(valid.normalizedMobile, '+919849012345');
});

test('buildWhatsAppUrl formats digits and encodes message safely', () => {
  const url = buildWhatsAppUrl('+91 98490-12345', 'Hello! Need quote & call');
  assert.equal(
    url,
    'https://wa.me/919849012345?text=Hello!%20Need%20quote%20%26%20call'
  );
});

test('sanitizeSafeUrl blocks dangerous schemes and permits safe protocols', () => {
  assert.equal(sanitizeSafeUrl('javascript:alert(1)', '#'), '#');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>', '#'), '#');
  assert.equal(sanitizeSafeUrl('https://example.com/project'), 'https://example.com/project');
  assert.equal(sanitizeSafeUrl('tel:+919849012345'), 'tel:+919849012345');
  assert.equal(sanitizeSafeUrl('/src/assets/images/test.jpg'), '/src/assets/images/test.jpg');
});
