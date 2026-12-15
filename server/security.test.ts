import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardAnalytics,
  createRateLimiter,
  enquiriesToCsv,
  escapeCsvCell,
  hashPassword,
  isSafeWebhookUrl,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './security';
import type { Enquiry } from '../src/types/agency';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('Hyderabad#2026!');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPassword('Hyderabad#2026!', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
});

test('HMAC session token signs, verifies, rejects tampering and expiry', () => {
  const token = signSessionToken(
    {
      sub: 'adm-1',
      email: 'admin@deccancrestmedia.in',
      name: 'Admin',
      role: 'super_admin',
    },
    60_000
  );

  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.email, 'admin@deccancrestmedia.in');
  assert.equal(verified.role, 'super_admin');

  // Tampered payload
  const tampered = `A${token.slice(1)}`;
  assert.equal(verifySessionToken(tampered), null);

  // Expired token
  const expired = signSessionToken(
    { sub: 'adm-1', email: 'a@b.com', name: 'A', role: 'manager' },
    -1000
  );
  assert.equal(verifySessionToken(expired), null);
});

test('escapeCsvCell neutralizes spreadsheet formula injection', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell('+123456'), "'+123456");
  assert.equal(escapeCsvCell('-SUM(A1:A2)'), "'-SUM(A1:A2)");
  assert.equal(escapeCsvCell('@evil'), "'@evil");
  assert.equal(escapeCsvCell('Kokapet, Hyderabad'), '"Kokapet, Hyderabad"');
});

test('enquiriesToCsv outputs header row and properly formatted records', () => {
  const sample: Enquiry = {
    id: 'ENQ-1',
    name: 'Kiran Kumar',
    company: 'Skyline Builders',
    mobile: '+919849012345',
    email: 'kiran@skyline.in',
    projectType: 'Gated Villa Community',
    serviceRequired: 'Google Ads Management',
    monthlyBudget: '₹1,00,000 – ₹2,50,000 / month',
    description: 'Need launch ads, Kokapet',
    marketingConsent: true,
    status: 'Qualified',
    sourcePage: '/contact',
    internalNotes: '=HYPERLINK("bad")',
    createdAt: '2026-12-15T08:00:00.000Z',
    updatedAt: '2026-12-15T08:00:00.000Z',
  };

  const csv = enquiriesToCsv([sample]);
  assert.ok(csv.includes('ID,Submitted At,Status,Name,Company'));
  assert.ok(csv.includes('ENQ-1'));
  assert.ok(csv.includes(`"'=HYPERLINK(""bad"")"`));
});

test('rate limiter enforces max requests within window', () => {
  const limiter = createRateLimiter(2, 10_000);
  const t0 = 1_000_000;
  assert.equal(limiter.check('1.2.3.4', t0).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 100).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 200).allowed, false);
  assert.equal(limiter.check('1.2.3.4', t0 + 11_000).allowed, true);
});

test('isSafeWebhookUrl blocks non-https and private/internal network targets', () => {
  assert.equal(isSafeWebhookUrl('https://hooks.slack.com/services/T00/B00/XXX'), true);
  assert.equal(isSafeWebhookUrl('http://hooks.slack.com/services/T00/B00/XXX'), false);
  assert.equal(isSafeWebhookUrl('https://localhost:3000/api'), false);
  assert.equal(isSafeWebhookUrl('https://127.0.0.1/hook'), false);
  assert.equal(isSafeWebhookUrl('https://169.254.169.254/latest/meta-data'), false);
  assert.equal(isSafeWebhookUrl('https://192.168.1.5/hook'), false);
});

test('computeDashboardAnalytics aggregates status counts and top services accurately', () => {
  const now = Date.parse('2026-12-15T12:00:00.000Z');
  const enquiries: Enquiry[] = [
    {
      id: '1',
      name: 'A',
      company: 'C1',
      mobile: '+919849000001',
      email: 'a@c1.in',
      projectType: 'Villas',
      serviceRequired: 'Google Ads Management',
      monthlyBudget: 'Budget A',
      description: 'Test brief 1',
      marketingConsent: true,
      status: 'New',
      sourcePage: '/contact',
      internalNotes: '',
      createdAt: '2026-12-14T12:00:00.000Z',
      updatedAt: '2026-12-14T12:00:00.000Z',
    },
    {
      id: '2',
      name: 'B',
      company: 'C2',
      mobile: '+919849000002',
      email: 'b@c2.in',
      projectType: 'Towers',
      serviceRequired: 'Google Ads Management',
      monthlyBudget: 'Budget B',
      description: 'Test brief 2',
      marketingConsent: true,
      status: 'Converted',
      sourcePage: '/contact',
      internalNotes: '',
      createdAt: '2026-11-01T12:00:00.000Z',
      updatedAt: '2026-11-01T12:00:00.000Z',
    },
  ];

  const stats = computeDashboardAnalytics(enquiries, 1, 'local-file', now);
  assert.equal(stats.totalEnquiries, 2);
  assert.equal(stats.byStatus.New, 1);
  assert.equal(stats.byStatus.Converted, 1);
  assert.equal(stats.recentLast7Days, 1);
  assert.equal(stats.topServices[0].service, 'Google Ads Management');
  assert.equal(stats.topServices[0].count, 2);
});
