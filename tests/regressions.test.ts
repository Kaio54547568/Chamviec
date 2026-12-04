import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Navbar } from '../src/components/Navbar.tsx';
import { EnterprisePartners } from '../src/components/EnterprisePartners.tsx';
import { readFileSync, existsSync } from 'node:fs';
import { DEFAULT_PROFILE, loadStudentProfile, resetProfile } from '../src/utils/storage.ts';
import { RIASEC_CODES, RIASEC_MAX_SCORES, hasCompletedRiasec } from '../src/utils/riasec.ts';
import { generateRecommendations, generateActionPlan } from '../src/utils/recommendation.ts';
import { getTestAttemptKey } from '../src/utils/testAttempt.ts';
import { isEnterpriseBatchOpen } from '../src/utils/enterpriseAvailability.ts';
import { ENTERPRISE_BATCHES } from '../src/server/enterpriseAndQuotaService.ts';
import { ENTERPRISE_PARTNERS } from '../src/data/enterprisePartners.ts';
import { getDatabaseConfig, endpoint } from '../src/server/database.ts';
import registerEnterprise from '../api/enterprise-register.ts';
import accountHandler, { normalizeSignupGrade, validateRegistrationProfile } from '../api/account.ts';
import chamAiHandler from '../api/cham-ai.ts';
import chamAiStreamHandler from '../api/cham-ai-stream.ts';
import { enterpriseAdminHandler, grantCreditHandler, eieHandler } from '../src/server/supplementalApi.ts';
import { getApiBaseUrl, resolveApiUrl } from '../src/utils/apiBase.ts';

function memoryStorage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); }, clear: () => values.clear(), key: () => null, get length() { return values.size; } };
}
function response() {
  return { statusCode: 200, body: undefined as any, headers: {} as Record<string, string>, setHeader(key: string, value: string) { this.headers[key] = value; }, status(code: number) { this.statusCode = code; return this; }, json(body: any) { this.body = body; return this; }, end() { return this; } };
}

test('new and reset profiles have no fabricated results; existing saved profiles survive', () => {
  const store = memoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true });
  const fresh = loadStudentProfile();
  assert.equal(hasCompletedRiasec(fresh), false);
  for (const field of ['favoriteSubjects', 'savedCareers', 'savedUniversities', 'reflections'] as const) assert.deepEqual(fresh[field], []);
  const saved = { ...fresh, notes: 'Keep my notes', riasecAnswerCount: 24, riasecScores: { R: 20, I: 19, A: 18, S: 17, E: 16, C: 15 } };
  store.setItem('cham_viec_student_profile_v2', JSON.stringify(saved));
  assert.equal(loadStudentProfile().notes, saved.notes);
  assert.equal(hasCompletedRiasec(loadStudentProfile()), true);
  assert.equal(hasCompletedRiasec(resetProfile()), false);
});

test('empty and incomplete surveys produce neither recommendations nor a personal action plan', () => {
  for (const profile of [DEFAULT_PROFILE, { ...DEFAULT_PROFILE, riasecAnswerCount: 23, riasecScores: { R: 20, I: 20, A: 20, S: 20, E: 20, C: 15 } }]) {
    assert.deepEqual(generateRecommendations(profile).recommendations, []);
    assert.deepEqual(generateActionPlan(profile), []);
  }
});

test('RIASEC uses 20 points per group and distinguishes different rating intensities', () => {
  assert.deepEqual(RIASEC_CODES.map(code => RIASEC_MAX_SCORES[code]), [20, 20, 20, 20, 20, 20]);
  const low = generateRecommendations({ ...DEFAULT_PROFILE, riasecAnswerCount: 24, riasecScores: { R: 9, I: 8, A: 7, S: 6, E: 5, C: 4 } });
  const high = generateRecommendations({ ...DEFAULT_PROFILE, riasecAnswerCount: 24, riasecScores: { R: 20, I: 19, A: 18, S: 17, E: 16, C: 15 } });
  assert.ok(low.recommendations.length > 0);
  assert.notDeepEqual(low.recommendations.map(r => r.breakdown.riasecScore), high.recommendations.map(r => r.breakdown.riasecScore));
  const allMax = generateRecommendations({ ...DEFAULT_PROFILE, riasecAnswerCount: 24, riasecScores: { R: 20, I: 20, A: 20, S: 20, E: 20, C: 20 } });
  assert.ok(allMax.recommendations.some(r => r.breakdown.riasecScore === 100));
});

test('complete legacy survey profiles remain usable', () => {
  assert.equal(hasCompletedRiasec({ ...DEFAULT_PROFILE, riasecAnswerCount: undefined, riasecScores: { R: 10, I: 12, A: 8, S: 6, E: 7, C: 9 } }), true);
});

test('survey retries retain their key; edits and resets get new keys', () => {
  const store = memoryStorage();
  const answers = { q1: { rating: 3, hasTried: false } };
  const first = getTestAttemptKey(answers, store);
  assert.equal(getTestAttemptKey(answers, store), first);
  const edited = getTestAttemptKey({ q1: { rating: 5, hasTried: false } }, store);
  assert.notEqual(edited, first);
  store.removeItem('cham_viec_test_idem_key');
  assert.notEqual(getTestAttemptKey({ q1: { rating: 5, hasTried: false } }, store), edited);
});

test('enterprise deadlines include the last millisecond of the day in Vietnam', () => {
  const batch = { ...ENTERPRISE_BATCHES[0], status: 'DANG_MO' as const, deadlineDate: '2026-11-02', scheduleDate: '2026-11-03', registeredSlots: 0 };
  assert.equal(isEnterpriseBatchOpen(batch, new Date('2026-11-02T16:59:59.999Z')), true);
  assert.equal(isEnterpriseBatchOpen(batch, new Date('2026-11-02T17:00:00.000Z')), false);
  assert.equal(isEnterpriseBatchOpen({ ...batch, status: 'SAP_MO' }, new Date('2026-11-01')), false);
  assert.equal(isEnterpriseBatchOpen({ ...batch, status: 'DA_HOAN_THANH' }, new Date('2026-11-01')), false);
  assert.equal(isEnterpriseBatchOpen({ ...batch, registeredSlots: batch.totalSlots }, new Date('2026-11-01')), false);
});

test('enterprise API rejects guests without consuming a seat', async () => {
  const batch = ENTERPRISE_BATCHES[0];
  const slotsBefore = batch.registeredSlots;
  const result = response();
  await registerEnterprise({ method: 'POST', body: { batchId: batch.id, studentName: 'Audit Test', studentEmail: 'audit@example.invalid', schoolName: 'Test' } }, result);
  assert.equal(result.statusCode, 401);
  assert.equal(result.body.success, false);
  assert.equal(batch.registeredSlots, slotsBefore);
});

test('enterprise confirmations remain non-bookable partners, with legal names from the documents', () => {
  assert.equal(ENTERPRISE_PARTNERS.length, 15);
  assert.equal(new Set(ENTERPRISE_PARTNERS.map(p => p.id)).size, 15);
  assert.equal(new Set(ENTERPRISE_PARTNERS.map(p => p.sourceSha256)).size, 15);
  for (const partner of ENTERPRISE_PARTNERS) {
    assert.equal(partner.confirmationStatus, 'AGREED_IN_PRINCIPLE');
    for (const unconfirmed of ['scheduleDate', 'deadlineDate', 'totalSlots', 'ticketPriceVND']) assert.equal(unconfirmed in partner, false);
    assert.equal(ENTERPRISE_BATCHES.some(batch => batch.id === partner.id), false);
  }
  assert.equal(ENTERPRISE_PARTNERS.find(p => p.id === 'partner-lita-foods')?.name, 'Công ty Cổ phần LITA Foods');
  assert.equal(ENTERPRISE_PARTNERS.find(p => p.id === 'partner-anh-vu-thinh-phat')?.name, 'Công ty TNHH Anh Vũ Thịnh Phát');
  assert.equal(ENTERPRISE_PARTNERS.find(p => p.id === 'partner-thang-nguyen')?.name, 'Công ty TNHH Đầu tư và Phát triển Thắng Nguyên');
});

test('enterprise navigation is primary and the partner directory does not offer unconfirmed bookings', () => {
  const navigation = renderToStaticMarkup(React.createElement(Navbar, {currentTab: 'enterprise', setCurrentTab: () => {}, profile: DEFAULT_PROFILE, onOpenAssistant: () => {}}));
  const enterprisePosition = navigation.indexOf('aria-label="Trải nghiệm doanh nghiệp"');
  assert.ok(enterprisePosition > 0 && enterprisePosition < navigation.indexOf('<details'));
  assert.equal((navigation.match(/aria-label="Trải nghiệm doanh nghiệp"/g) || []).length, 1);
  const directory = renderToStaticMarkup(React.createElement(EnterprisePartners));
  assert.equal((directory.match(/<article/g) || []).length, 6);
  assert.match(directory, /15 đơn vị đã đồng ý hỗ trợ/);
  assert.match(directory, /Lịch, số chỗ và chi phí trải nghiệm chưa công bố/);
  assert.doesNotMatch(directory, /Đăng ký|giữ chỗ|miễn phí|0 VNĐ/);
});

test('server configuration accepts integration aliases and reports missing settings without claiming an empty database', async () => {
  const url = 'https://example.supabase.co', key = 'server-secret-placeholder';
  assert.deepEqual(getDatabaseConfig({SUPABASE_URL: ` ${url} `, SUPABASE_SECRET_KEY: ` ${key} `}), {url, key});
  assert.deepEqual(getDatabaseConfig({VITE_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key}), {url, key});
  for (const env of [{}, {SUPABASE_URL: url}, {SUPABASE_URL: url, SUPABASE_SECRET_KEY: 'sb_publishable_not_a_server_secret'}]) {
    const result = response();
    await endpoint(async () => getDatabaseConfig(env))({method: 'POST'}, result);
    assert.equal(result.statusCode, 503);
    assert.equal(result.body.code, 'DATABASE_NOT_CONFIGURED');
    assert.doesNotMatch(JSON.stringify(result.body), /chưa được khởi tạo|server-secret|sb_publishable/);
  }
});

test('admin and EIE APIs require an authenticated account', async () => {
  for (const [handler, method] of [[enterpriseAdminHandler, 'GET'], [enterpriseAdminHandler, 'PATCH'], [grantCreditHandler, 'POST'], [eieHandler, 'POST']] as const) {
    const res=response(); await handler({method,headers:{},body:{}},res);
    assert.equal(res.statusCode,401); assert.equal(res.body.data,undefined);
  }
});

test('interest scoring has no floor or invented competency, values and environment points', () => {
 const low=generateRecommendations({...DEFAULT_PROFILE,riasecAnswerCount:24,riasecScores:{R:4,I:4,A:4,S:4,E:4,C:4}});
 assert.ok(low.recommendations.every(r=>r.matchScore===0 && r.breakdown.competencyScore===0 && r.breakdown.valuesScore===0 && r.breakdown.environmentScore===0));
 const high=generateRecommendations({...DEFAULT_PROFILE,riasecAnswerCount:24,riasecScores:{R:20,I:20,A:20,S:20,E:20,C:20}});
 assert.ok(high.recommendations.every(r=>r.matchScore===100));
 assert.ok(high.recommendations.every(r=>r.missingInformation.some(x=>x.includes('chưa phân hóa'))));
});

test('every Vercel API rewrite points to an existing serverless handler', () => {
  const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const route of rewrites) {
    const targetPath = route.destination.split('?')[0];
    if (route.source.startsWith('/api/')) {
      assert.ok(existsSync(new URL(`..${targetPath}.ts`, import.meta.url)), route.source);
    } else {
      assert.ok(existsSync(new URL(`../public${targetPath}`, import.meta.url)), route.source);
    }
  }
  for (const source of ['/api/eie/register-english-account', '/api/enterprise/registrations', '/api/enterprise/registrations/:code/status', '/api/test-quota/grant-credit', '/privacy', '/delete-account']) {
    assert.ok(rewrites.some((r: any) => r.source === source), source);
  }
});

test('resolveApiUrl keeps relative /api paths on web and prefixes production URL on Capacitor native', () => {
  const previousWindow = (globalThis as any).window;
  try {
    delete (globalThis as any).window;
    assert.equal(getApiBaseUrl(), '');
    assert.equal(resolveApiUrl('/api/cham-ai'), '/api/cham-ai');
    assert.equal(resolveApiUrl('/data/admissions/manifest.json'), '/data/admissions/manifest.json');
    assert.equal(resolveApiUrl('https://example.com/api/test'), 'https://example.com/api/test');

    (globalThis as any).window = { Capacitor: { isNativePlatform: () => true } };
    assert.equal(getApiBaseUrl(), 'https://chamviec2026.vercel.app');
    assert.equal(resolveApiUrl('/api/cham-ai/stream'), 'https://chamviec2026.vercel.app/api/cham-ai/stream');
    assert.equal(resolveApiUrl('/api/account?action=catalog&page=0'), 'https://chamviec2026.vercel.app/api/account?action=catalog&page=0');
    assert.equal(resolveApiUrl('/data/admissions/manifest.json'), '/data/admissions/manifest.json');
    assert.equal(resolveApiUrl('https://example.com/test'), 'https://example.com/test');
  } finally {
    if (previousWindow === undefined) delete (globalThis as any).window;
    else (globalThis as any).window = previousWindow;
  }
});

test('API handlers reflect allowed Capacitor/prod CORS origins and respond 204 to OPTIONS preflight', async () => {
  const allowedOrigins = [
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
    'https://chamviec2026.vercel.app',
  ];
  const wrapped = endpoint(async (_req, res) => res.json({ success: true }));

  for (const handler of [wrapped, chamAiHandler, chamAiStreamHandler]) {
    for (const origin of allowedOrigins) {
      const res = response();
      await handler({ method: 'OPTIONS', headers: { origin } }, res);
      assert.equal(res.statusCode, 204);
      assert.equal(res.headers['Access-Control-Allow-Origin'], origin);
      assert.equal(res.headers['Vary'], 'Origin');
      assert.match(res.headers['Access-Control-Allow-Methods'], /OPTIONS/);
      assert.match(res.headers['Access-Control-Allow-Headers'], /X-Admin-Token/);
    }

    const blockedRes = response();
    await handler({ method: 'OPTIONS', headers: { origin: 'https://evil.example.com' } }, blockedRes);
    assert.equal(blockedRes.statusCode, 204);
    assert.equal(blockedRes.headers['Access-Control-Allow-Origin'], undefined);
  }
});

test('account deletion endpoint requires authentication, supports CORS preflight, and deletes user cleanly', async () => {
  const preflight = response();
  await accountHandler({ method: 'OPTIONS', query: { action: 'delete' }, headers: { origin: 'https://localhost' } }, preflight);
  assert.equal(preflight.statusCode, 204);
  assert.equal(preflight.headers['Access-Control-Allow-Origin'], 'https://localhost');

  const wrongMethod = response();
  await accountHandler({ method: 'GET', query: { action: 'delete' }, headers: {} }, wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);

  for (const method of ['POST', 'DELETE'] as const) {
    const res = response();
    await accountHandler({ method, query: { action: 'delete' }, headers: {}, body: { confirm: true } }, res);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.success, false);
  }

  const accountSource = readFileSync(new URL('../api/account.ts', import.meta.url), 'utf8');
  assert.match(accountSource, /db\.auth\.admin\.deleteUser\(user\.id\)/);
  assert.match(accountSource, /from\('credit_grants'\)\.delete\(\)\.eq\('user_id',\s*user\.id\)/);
});

test('signup profile validation requires school for grades 10-12 and allows empty school for Thí sinh tự do', async () => {
  assert.equal(normalizeSignupGrade('10'), '10');
  assert.equal(normalizeSignupGrade('Lớp 11'), '11');
  assert.equal(normalizeSignupGrade('lop_12'), '12');
  assert.equal(normalizeSignupGrade('Thí sinh tự do'), 'tu_do');
  assert.equal(normalizeSignupGrade('thi_sinh_tu_do'), 'tu_do');
  assert.equal(normalizeSignupGrade('unknown'), null);

  // Grades 10-12 require schoolName
  const missingSchool = validateRegistrationProfile({ fullName: 'Nguyễn Minh Anh', grade: '11', schoolName: '' });
  assert.ok(missingSchool.error);
  const signupMissingSchoolRes = response();
  await accountHandler(
    {
      method: 'POST',
      query: { action: 'signup' },
      headers: {},
      body: {
        email: 'student@example.com',
        password: 'password123',
        profile: { fullName: 'Nguyễn Minh Anh', grade: '11', schoolName: '' },
      },
    },
    signupMissingSchoolRes,
  );
  assert.equal(signupMissingSchoolRes.statusCode, 400);
  assert.equal(signupMissingSchoolRes.body.success, false);

  // Thí sinh tự do allows empty schoolName and optional phone
  const tuDoValid = validateRegistrationProfile({
    fullName: 'Trần Gia Bảo',
    grade: 'Thí sinh tự do',
    schoolName: '',
    phone: '',
  });
  assert.equal(tuDoValid.error, undefined);
  assert.deepEqual(tuDoValid.profile, {
    fullName: 'Trần Gia Bảo',
    grade: 'tu_do',
    schoolName: '',
    phone: '',
  });

  // Invalid phone rejected, valid phone accepted
  const badPhone = validateRegistrationProfile({
    fullName: 'Trần Gia Bảo',
    grade: 'tu_do',
    schoolName: '',
    phone: 'abc123',
  });
  assert.ok(badPhone.error);
  const goodPhone = validateRegistrationProfile({
    fullName: 'Lê Hà Vy',
    grade: 'Lớp 12',
    schoolName: 'THPT Chu Văn An',
    phone: '0912 345 678',
  });
  assert.equal(goodPhone.error, undefined);
  assert.equal(goodPhone.profile?.phone, '0912 345 678');
});

test('verify-otp and resend-otp validate payloads cleanly and support CORS preflight', async () => {
  for (const action of ['verify-otp', 'resend-otp'] as const) {
    const preflight = response();
    await accountHandler({ method: 'OPTIONS', query: { action }, headers: { origin: 'https://localhost' } }, preflight);
    assert.equal(preflight.statusCode, 204);
    assert.equal(preflight.headers['Access-Control-Allow-Origin'], 'https://localhost');

    const wrongMethod = response();
    await accountHandler({ method: 'GET', query: { action }, headers: {} }, wrongMethod);
    assert.equal(wrongMethod.statusCode, 405);
  }

  const badOtp = response();
  await accountHandler(
    { method: 'POST', query: { action: 'verify-otp' }, headers: {}, body: { email: 'hocsinh@example.com', token: '12ab' } },
    badOtp,
  );
  assert.equal(badOtp.statusCode, 400);
  assert.equal(badOtp.body.success, false);

  const badResendEmail = response();
  await accountHandler(
    { method: 'POST', query: { action: 'resend-otp' }, headers: {}, body: { email: 'not-an-email' } },
    badResendEmail,
  );
  assert.equal(badResendEmail.statusCode, 400);
  assert.equal(badResendEmail.body.success, false);
});

test('eieHandler accepts thi_sinh_tu_do alongside lop_10..lop_12', async () => {
  const res = response();
  await eieHandler(
    {
      method: 'POST',
      headers: {},
      body: {
        fullName: 'Nguyễn Tự Do',
        gradeLevel: 'thi_sinh_tu_do',
        contactEmail: 'tudo@example.com',
      },
    },
    res,
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.gradeLevel, 'thi_sinh_tu_do');
});
