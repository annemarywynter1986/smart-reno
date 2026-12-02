// Builds a self-contained, email-ready QA report: report.html (embedded
// screenshots as base64) and SmartReno-QA-Report.pdf (via Playwright print).
//
//   node scripts/build-report.mjs
//
// Keep the findings text in sync with bugs/*.md — this script owns the
// presentation, those files own the detail.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ev = (name) => {
  const b64 = readFileSync(join(root, 'bugs/evidence', name)).toString('base64');
  return `data:image/jpeg;base64,${b64}`;
};

const img = {
  dashboard: ev('01-dashboard.jpg'),
  notFound: ev('02-404-page.jpg'),
  markup: ev('03-bug001-markup-doubles.jpg'),
  invalid: ev('04-bug002-invalid-input-accepted.jpg'),
  advanced: ev('05-bug002-advanced-to-step2.jpg'),
};

const findings = [
  {
    id: 'BUG-001', pri: 'P2', sev: 'High', area: 'Quotes / money path',
    title: 'Quote subtotal silently doubles; displayed markup multiplier does not match the math',
    repro: ['New Quote → Create Blank Quote', 'Add Line Item: Qty 3, Materials $100, Labor $50', 'Blur to recalculate'],
    actual: 'LINE COST $450.00 (correct), but Subtotal (with markup) = $900.00 — exactly 2× the cost basis. The Markup Multiplier control showed "20% (1.20×)", yet 450 × 1.20 = $540, not $900. In a first run the multiplier was blank and the subtotal was still $900. The number shown in the multiplier is not the number used to compute the client price.',
    expected: 'The displayed multiplier and the computed subtotal must agree. With no / 1× markup, subtotal should equal the line-item sum ($450). If a default markup is intended, the control must show the value actually applied.',
    impact: 'This is the money path. A contractor reading "LINE COST $450" may send a quote the client sees at $900 (+tax), or misjudge their own margin. Silent, unreconcilable price math erodes trust fast.',
    evidence: [{ src: img.markup, cap: 'Qty 3 × ($100 + $50): line cost $450, but subtotal $900 with "1.20×" shown and 50% margin — the numbers do not reconcile.' }],
  },
  {
    id: 'BUG-002', pri: 'P2', sev: 'Medium', area: 'Onboarding / validation',
    title: 'Onboarding step 1 accepts invalid data and advances',
    repro: ['Onboarding step 1', 'Address "x", Years "-3", Crew "99999999", Website "not a url", Google Business "javascript:alert(1)"', 'Save & Continue'],
    actual: 'All values accepted with no validation error; wizard advances to Step 2 of 9 and the values persist to the live Company Profile.',
    expected: 'Reject negative years and absurd crew sizes; validate URLs as http(s) and reject javascript: and other non-http schemes; sanity-check the address.',
    impact: 'Data quality (bad data flows to matching, the public directory, and client proposals) plus a latent stored-XSS vector if any surface ever renders the stored social links as live <a href> without scheme-checking.',
    evidence: [
      { src: img.invalid, cap: 'Required fields accept "x", "-3", "99999999", "not a url" with no error.' },
      { src: img.advanced, cap: 'Save & Continue advances to Step 2 of 9 (step 1 marked complete) despite the invalid data.' },
    ],
  },
  { id: 'BUG-003', pri: 'P3', sev: 'Low', area: 'Onboarding / UI',
    title: 'Onboarding progress % disagrees across three surfaces',
    actual: 'Dashboard card shows 25% / 50%; the wizard header shows 11% / 22% for the same steps (9-step vs a coarser denominator). They never agree.',
    expected: 'One source of truth for completion %, shown identically everywhere.', impact: 'Cosmetic/trust; two different numbers for the same thing on one navigation path.', evidence: [] },
  { id: 'BUG-004', pri: 'P3', sev: 'Low', area: 'Quotes / UI',
    title: 'Quote number shown in the builder differs from the saved number',
    actual: 'Pre-save QUOTE # (#8419) differed from the persisted number (#5138) for the same quote.',
    expected: 'Reserve and keep the real number, or do not show one until assigned.', impact: 'Confusing if referenced before save.', evidence: [] },
  { id: 'BUG-005', pri: 'P3', sev: 'Low', area: 'Quotes / IA',
    title: '"Quote" and "Estimate" used interchangeably in one flow',
    actual: 'Same object labeled "New Quote" then "Untitled Estimate"; routes go /quotes/new → /estimates/{id}; send dialog says "Send Quote as Email".',
    expected: 'Pick one term and use it in labels, titles, and routes.', impact: 'Comprehension/polish; complicates support.', evidence: [] },
  { id: 'BUG-006', pri: 'P3', sev: 'Medium (a11y)', area: 'Accessibility',
    title: 'Form inputs lack programmatic labels and error semantics',
    actual: 'Inputs are not associated with their labels; validation errors carry no aria-invalid / aria-describedby; onboarding stepper buttons expose no accessible name.',
    expected: 'Associate labels; set aria-invalid + aria-describedby on failure; name the stepper buttons.', impact: 'Degraded screen-reader/keyboard experience; WCAG/ADA exposure. Low-effort fixes. (Positive: a working "Skip to main content" link and html lang="en" are present.)', evidence: [] },
  { id: 'BUG-007', pri: 'P3', sev: 'Low', area: 'Routing',
    title: '/contractor/login spins on "Loading profile…" forever',
    actual: 'Reserved word "login" is swallowed by the /contractor/{slug} profile route and never resolves to 404 or a sign-in screen; it hangs on "Loading profile…".',
    expected: 'Reserve such words; time unresolved slugs out to the "Profile Not Found" card.', impact: 'Low, but an infinite spinner with no failure state is a bad fallback for a plausible guess.', evidence: [] },
];

const observations = [
  'Concierge AI, asked about escrow milestones, replied with "guaranteed funds" and "instant release… no chasing payments or delayed checks!". Absolute guarantees from an AI about a payments product are a compliance/trust risk — describe the mechanism, don\'t promise outcomes.',
  'Chat quick-questions are homeowner-oriented ("Match with a vetted contractor") but shown to a contractor — tailor per role.',
  'The dashboard stacks four setup banners (insurance, license, lead intake, onboarding) plus a "Connect Your Website Leads" modal on every load — a lot of simultaneous nagging for a first session. "Remind Me Later" persists across reloads but not across sessions.',
];

const pill = (txt, cls) => `<span class="pill ${cls}">${txt}</span>`;
const priCls = (p) => (p === 'P2' ? 'p2' : 'p3');

const findingHtml = (f) => `
  <section class="finding">
    <h3><span class="fid">${f.id}</span> ${f.title}</h3>
    <div class="meta">${pill(f.pri, priCls(f.pri))} ${pill('Severity: ' + f.sev, 'sev')} ${pill(f.area, 'area')}</div>
    ${f.repro ? `<p class="lbl">Steps to reproduce</p><ol>${f.repro.map((r) => `<li>${r}</li>`).join('')}</ol>` : ''}
    <p class="lbl">Actual</p><p>${f.actual}</p>
    <p class="lbl">Expected</p><p>${f.expected}</p>
    <p class="lbl">Impact</p><p>${f.impact}</p>
    ${f.evidence.map((e) => `<figure><img src="${e.src}" alt="${f.id} evidence"/><figcaption>${e.cap}</figcaption></figure>`).join('')}
  </section>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
<title>SmartReno Contractor Portal — QA Findings</title>
<style>
  :root { --ink:#1a2233; --muted:#5b6678; --line:#e4e8ef; --brand:#1e3a8a; --p2:#b45309; --p3:#475569; }
  * { box-sizing:border-box; }
  body { font:14px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif; color:var(--ink); margin:0; }
  .wrap { max-width:860px; margin:0 auto; padding:40px 48px; }
  header.cover { border-bottom:3px solid var(--brand); padding-bottom:20px; margin-bottom:28px; }
  .kicker { color:var(--brand); font-weight:700; letter-spacing:.08em; text-transform:uppercase; font-size:12px; }
  h1 { font-size:28px; margin:6px 0 4px; }
  .sub { color:var(--muted); }
  .facts { display:grid; grid-template-columns:repeat(2,1fr); gap:4px 24px; margin:18px 0 0; font-size:13px; }
  .facts div { border-bottom:1px solid var(--line); padding:4px 0; }
  .facts b { color:var(--muted); font-weight:600; }
  h2 { font-size:19px; border-bottom:1px solid var(--line); padding-bottom:6px; margin:34px 0 14px; }
  table.sum { width:100%; border-collapse:collapse; font-size:13px; }
  table.sum th, table.sum td { text-align:left; padding:8px 10px; border-bottom:1px solid var(--line); vertical-align:top; }
  table.sum th { color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.04em; }
  .pill { display:inline-block; padding:2px 9px; border-radius:999px; font-size:11px; font-weight:700; line-height:1.7; }
  .pill.p2 { background:#fef3c7; color:var(--p2); } .pill.p3 { background:#eef2f7; color:var(--p3); }
  .pill.sev { background:#f1f5f9; color:#334155; font-weight:600; } .pill.area { background:#eef5ff; color:var(--brand); font-weight:600; }
  .finding { margin:26px 0; padding-top:4px; break-inside:avoid; }
  .finding h3 { font-size:16px; margin:0 0 8px; }
  .fid { color:var(--brand); font-weight:800; }
  .meta { margin-bottom:10px; } .meta .pill { margin-right:6px; }
  .lbl { font-size:11px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); font-weight:700; margin:12px 0 2px; }
  ol { margin:4px 0 4px 18px; padding:0; } ol li { margin:2px 0; }
  figure { margin:12px 0 0; border:1px solid var(--line); border-radius:8px; overflow:hidden; break-inside:avoid; }
  figure img { width:100%; display:block; }
  figcaption { font-size:12px; color:var(--muted); padding:8px 12px; background:#fafbfc; border-top:1px solid var(--line); }
  .verdict { background:#f6f8fb; border:1px solid var(--line); border-radius:10px; padding:16px 20px; }
  .verdict p { margin:8px 0; }
  ul.obs { margin:8px 0 0; padding-left:18px; } ul.obs li { margin:6px 0; }
  footer { margin-top:40px; padding-top:14px; border-top:1px solid var(--line); color:var(--muted); font-size:12px; }
  @page { margin:16mm 0; }
</style></head>
<body><div class="wrap">
  <header class="cover">
    <div class="kicker">Exploratory QA Report</div>
    <h1>SmartReno Contractor Portal</h1>
    <div class="sub">Smoke &amp; exploratory test findings with evidence</div>
    <div class="facts">
      <div><b>Target</b> smartreno.io/contractor/*</div>
      <div><b>Date</b> 2026-12-02</div>
      <div><b>Tester</b> Anne Mary Wynter</div>
      <div><b>Build</b> Production SPA (Supabase backend)</div>
      <div><b>Scope</b> 31 routes, onboarding, quotes, chat, mobile</div>
      <div><b>Account</b> Contractor role (empty data)</div>
    </div>
  </header>

  <h2>Executive summary</h2>
  <div class="verdict">
    <p><b>The portal is in solid shape for an early-stage product.</b> Every route renders, no page crashed, the core flows (onboarding, quote building) complete end to end, the 404 page is clean, global search safely escapes HTML, and the mobile layout is genuinely well done (bottom tab bar, no horizontal scroll).</p>
    <p><b>Nothing here is P1.</b> A P1 blocks the core job — receive bid → quote → win → get paid — and none of these do. The headline item is <b>BUG-001</b>: a money-path calculation where the client-facing subtotal doubles and the displayed markup multiplier doesn't match the math. It needs a product decision, not an emergency. The rest are input-validation gaps and polish.</p>
  </div>

  <h2>Findings at a glance</h2>
  <table class="sum">
    <tr><th>ID</th><th>Priority</th><th>Severity</th><th>Area</th><th>Summary</th></tr>
    ${findings.map((f) => `<tr><td><b>${f.id}</b></td><td>${pill(f.pri, priCls(f.pri))}</td><td>${f.sev}</td><td>${f.area}</td><td>${f.title}</td></tr>`).join('')}
  </table>

  <h2>Detailed findings</h2>
  ${findings.map(findingHtml).join('')}

  <h2>Observations (not filed as bugs)</h2>
  <ul class="obs">${observations.map((o) => `<li>${o}</li>`).join('')}</ul>

  <h2>What works well</h2>
  <ul class="obs">
    <li>All 31 contractor routes render without crashes; clean 404 page for unknown routes.</li>
    <li>Global search escapes injected HTML (basic XSS smoke passes).</li>
    <li>Mobile (≤414px): proper bottom tab bar, hamburger nav, no horizontal scroll.</li>
    <li>Quote builder auto-applies NJ sales tax (6.625%) and shows an internal profit analysis.</li>
    <li>Sign-up prefills contact fields into onboarding; "Skip to main content" and html lang are present.</li>
  </ul>

  <figure><img src="${img.dashboard}" alt="Contractor dashboard"/><figcaption>Contractor dashboard — clean render, workflow tiles, four setup banners.</figcaption></figure>
  <figure><img src="${img.notFound}" alt="404 page"/><figcaption>Clean 404 page for unknown top-level routes.</figcaption></figure>

  <footer>
    Prepared by Anne Mary Wynter · Exploratory + Playwright smoke suite (45 tests).
    Regression guards for BUG-001 and BUG-002 ship as <code>test.fixme</code> and flip to passing when fixed.
    Full per-bug write-ups and a Jira CSV accompany this report in the <code>smartreno-qa</code> repository.
  </footer>
</div></body></html>`;

writeFileSync(join(root, 'report.html'), html);
console.log('Wrote report.html');

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({
  path: join(root, 'SmartReno-QA-Report.pdf'),
  format: 'A4',
  printBackground: true,
  margin: { top: '14mm', bottom: '14mm', left: '0', right: '0' },
});
await browser.close();
console.log('Wrote SmartReno-QA-Report.pdf');
