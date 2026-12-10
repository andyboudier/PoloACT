#!/usr/bin/env node
// Re-derive the demo from the TPPC app.
//
// The demo is the TPPC app with a different palette and a different name, run
// against the visitor's browser instead of Firestore. It has no changes of its
// own to the app's behaviour, so keeping it current is a copy plus a rebrand
// rather than a merge — run this whenever TPPC gains something the demo should
// show.
//
//   node resync-from-tppc.mjs /path/to/tppc/polo-chukkas-deploy
//
// Files that ARE the demo — storage-local.js, trophyStore.js, trophyStore-local.js, demoSeed.js,
// demoReset.js, demoConfig.js, firebase.js, auth-provider.js, authFirebase.js,
// authLocal.js, DemoChrome.jsx, main.jsx, index.html, vite.config.js — are
// never touched. TPPC's storage.js is copied in as storage-firestore.js: it is
// what the demo runs on once its Firebase project is configured.

import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const tppc = process.argv[2];
if (!tppc) {
  console.error('usage: node resync-from-tppc.mjs /path/to/tppc/polo-chukkas-deploy');
  process.exit(1);
}
const from = join(tppc, 'src');
const to = new URL('./src/', import.meta.url).pathname;

// Shared with TPPC verbatim.
const SHARED = [
  'PoloChukkas.jsx', 'tournamentPdf.js', 'pdfShared.js', 'pdfFonts.js',
  'FixtureBoard.jsx', 'ChukkaBoard.jsx', 'liveScoreActivity.js',
  'handicap.js', 'stageMode.js', 'auth.js', 'AuthSheet.jsx', 'EntryContact.jsx',
  'groundPins.js', 'notices.js', 'NoticeBanner.jsx', 'lessons.js', 'LessonsBoard.jsx',
  'SignInTest.jsx', 'accountLink.js', 'TermsSheet.jsx', 'RateCardEditor.jsx', 'terms.js',
  // The Home design (TPPC took it from TPPC-Dev on 26 October 2026). Club
  // neutral: each reads TERMS_CLUB from terms.js, rebranded below.
  'HomeDashboard.jsx', 'home.js', 'luxTheme.js', 'AuthActionPage.jsx', 'privacy.js',
  'emailAction.js', 'bookingEmail.js', 'push.js', 'appEnv.js', 'ArenaRollPicker.jsx',
];
// Missing any of these is not a skip but a broken build: PoloChukkas.jsx
// imports them. Say so rather than leave the demo half-copied.
const REQUIRED = new Set(SHARED);
for (const f of SHARED) {
  const src = join(from, f);
  if (!existsSync(src)) {
    if (REQUIRED.has(f)) { console.error(`missing from TPPC: ${f} — the demo will not build without it`); process.exit(1); }
    continue;
  }
  copyFileSync(src, join(to, f));
}
// Same file, different name: TPPC's Firestore storage becomes the demo's
// Firestore mode. Its own firebase.js supplies the demo project's `db`.
copyFileSync(join(from, 'storage.js'), join(to, 'storage-firestore.js'));
copyFileSync(join(from, 'trophyStore.js'), join(to, 'trophyStore-firestore.js'));
// The public legal pages are written from terms.js and privacy.js on every
// build, by the same script as TPPC's.
mkdirSync(new URL('./scripts/', import.meta.url).pathname, { recursive: true });
copyFileSync(join(tppc, 'scripts', 'legal-pages.mjs'), new URL('./scripts/legal-pages.mjs', import.meta.url).pathname);
console.log(`copied ${SHARED.length + 3} shared source files`);

// ── Rebrand ────────────────────────────────────────────────────────────
const p = join(to, 'PoloChukkas.jsx');
let s = readFileSync(p, 'utf8');
const fail = [];
const sub = (old, next, label) => {
  const n = s.split(old).length - 1;
  if (n !== 1) { fail.push(`${label}: ${n} matches`); return; }
  s = s.replace(old, next);
};

// PoloACT house colours in place of TPPC's. The variable NAMES are the club
// apps' and deliberately unchanged, so the whole app is rebranded by this block
// alone — "burgundy" here means "the club's primary", not the hue.
sub(`          --burgundy: #6b1f2a;
          --burgundy-deep: #4a1419;
          --burgundy-soft: #8a2f3a;
          --cream: #f4ecd8;
          --cream-warm: #e9dec3;
          --cream-pale: #faf5e6;
          --gold: #b8924a;
          --gold-bright: #d4a85a;
          --ink: #1c1612;
          --muted: #6b5e4e;
          --line: #d4c8a8;`,
`          --burgundy: #1f3d2b;
          --burgundy-deep: #14291d;
          --burgundy-soft: #2c5540;
          --cream: #f3ede1;
          --cream-warm: #e8e0cf;
          --cream-pale: #fbf9f4;
          --gold: #a97f45;
          --gold-bright: #c6a468;
          --ink: #1a241c;
          --muted: #6b6456;
          --line: #e0d8c4;`, 'palette');

sub("  const CONTACT_EMAIL = 'info@tedworthparkpolo.com';",
    "  const CONTACT_EMAIL = 'hello@poloact.co.uk';", 'contact email');

// The demo's captain PIN is 0000, not the club's. Anyone should be able to see
// the captain's side of the app without being told a code, and the demo bar
// prints it on screen — so it may as well be the most obvious four digits
// there are. The clubs keep their own PIN.
// Entering a tournament in the demo is a note to the office, not the full
// registration form: the fixtures list was too much form. The PoloACT hub
// emails it on.
sub("  const TOURNAMENT_ENTRY = { mode: 'form', endpoint: '', email: CONTACT_EMAIL };",
    "  const TOURNAMENT_ENTRY = { mode: 'contact', endpoint: 'https://poloact.co.uk/api/tournament-entry', email: CONTACT_EMAIL };", 'tournament entry mode');

// Each app tells the hub which office to mail. The hub holds the addresses.
sub("  const CLUB_ID = 'tppc';",
    "  const CLUB_ID = 'demo';", 'club id');

sub("  const CAPTAIN_PIN = '1907';",
    "  const CAPTAIN_PIN = '0000';", 'captain PIN');

sub(`              Est. 1907
            </div>`, `              A PoloACT demo club
            </div>`, 'header eyebrow');
sub(`              Tedworth Park
            </h1>`, `              PoloACT
            </h1>`, 'header title');
sub(`              Polo Club
            </div>`, `              Demo Polo Club
            </div>`, 'header subtitle');
sub(`              Home of Military Polo
            </div>`, `              Everything here is made up
            </div>`, 'header strapline');

// TPPC wakes its Firebase provider from the app when Home opens. The demo has
// installed its own provider (browser-only or its Firebase project) before
// the app renders, so the app's loader just reports that one.
sub("    import('./authFirebase').then(m => m.installClubAuth())",
    "    import('./auth-provider.js').then(() => window.auth)", 'app sign-in loader');

sub("          <div>Tedworth Park Polo Club · Tidworth, Wiltshire</div>",
    "          <div>PoloACT Demo Polo Club · a made-up club</div>", 'footer place');

const clubs = s.split('Tedworth Park Polo Club').length - 1;
s = s.split('Tedworth Park Polo Club').join('PoloACT Demo Polo Club');
const files = s.split('TPPC-chukkas-').length - 1;
s = s.split('TPPC-chukkas-').join('poloact-demo-chukkas-');

if (fail.length) {
  console.error('\nrebrand failed — TPPC has moved and these anchors need updating:');
  for (const f of fail) console.error('  -', f);
  process.exit(1);
}
writeFileSync(p, s);
console.log(`rebranded: palette, contact, header, ${clubs} club names, ${files} download prefixes`);

// The booking terms: the demo club's name, colours and made-up details in
// place of TPPC's. TermsSheet.jsx reads all of it from TERMS_CLUB here.
const tp = join(to, 'terms.js');
s = readFileSync(tp, 'utf8');
// TERMS_CLUB is the one block that is the club's: the Home screen, the dark
// theme, the terms and privacy screens and the legal pages all read it.
sub("  name: 'Tedworth Park Polo Club', short: 'Tedworth Park', place: 'Tidworth, Wiltshire', slug: 'tppc',",
    "  name: 'PoloACT Demo Polo Club', short: 'PoloACT Demo', place: 'a made-up club', slug: 'poloact-demo',", 'terms club name');
sub("  crest: '/tppc-crest.png', crestRound: true,", "  crest: '/icon-192.png', crestRound: true,", 'terms crest');
sub("  burgundy: '#6b1f2a',", "  burgundy: '#1f3d2b',", 'terms primary');
sub(`    bg: '#120d0b', card: '#1f1714', card2: '#2a1f1a', line: '#3d2e24', burg: '#6b1f2a',
    gold: '#b8924a', gold2: '#d4a85a', cream: '#f4ecd8', muted: '#b3a48c', dim: '#9c8d77',`,
`    bg: '#0e1a12', card: '#16271c', card2: '#1e3326', line: '#2c4334', burg: '#1f3d2b',
    gold: '#a97f45', gold2: '#c6a468', cream: '#f3ede1', muted: '#b0aa98', dim: '#8f8a7a',`, 'terms colours');
sub('Tedworth Park, Tidworth, Wiltshire SP9 7AH. Part of the Armed Forces Equine Charity (Registered Charity No. 1184971). Phone 01980 846705 (office) or 07592 404102 (mobile); email info@tedworthparkpolo.com.',
    'a demonstration club made up for PoloACT — it has no address, and these terms are TPPC’s draft shown as an example. Email hello@poloact.co.uk.', 'terms address');
sub(', not with ACT Systems or the Armed Forces Equine Charity.', ', not with ACT Systems.', 'terms contract');
sub('12.1 If something goes wrong, email info@tedworthparkpolo.com.', '12.1 If something goes wrong, email hello@poloact.co.uk.', 'terms complaints');
s = s.split('through the TPPC app').join('through the club’s app');
s = s.split('the TPPC current price list').join('the club’s current price list');
s = s.split('Polo Biz Ltd').join('the club’s pony supplier');
s = s.split('Tedworth Park Polo Club').join('PoloACT Demo Polo Club');
if (fail.length) {
  console.error('\nterms rebrand failed — TPPC has moved and these anchors need updating:');
  for (const f of fail) console.error('  -', f);
  process.exit(1);
}
writeFileSync(tp, s);
console.log('rebranded: booking terms');

// The privacy notice: the same file in every club but its PRIVACY_CLUB block.
const pp = join(to, 'privacy.js');
s = readFileSync(pp, 'utf8');
sub(`  controller: 'Tedworth Park Polo Club',
  address: 'Tedworth Park, Tidworth, Wiltshire SP9 7AH',
  email: 'info@tedworthparkpolo.com',
  phone: '01980 846705',`,
`  controller: 'ACT Systems Ltd, for the PoloACT demo',
  address: 'a made-up club with no address',
  email: 'hello@poloact.co.uk',
  phone: 'by email only',`, 'privacy contact');
sub("  ponySupplier: 'Polo Biz Ltd',", "  ponySupplier: '',", 'privacy pony supplier');
// The demo sends no push notifications and copies no office.
sub("  push: true,\n  officeCopies: true,", "  push: false,\n  officeCopies: false,", 'privacy switches');
s = s.split('Tedworth Park Polo Club').join('PoloACT Demo Polo Club');
if (fail.length) {
  console.error('\nprivacy rebrand failed — TPPC has moved and these anchors need updating:');
  for (const f of fail) console.error('  -', f);
  process.exit(1);
}
writeFileSync(pp, s);
console.log('rebranded: privacy notice');
console.log('\nleft alone: storage-local.js, trophyStore.js (selector), trophyStore-local.js, demoSeed.js, demoReset.js, demoConfig.js, firebase.js, auth-provider.js, authFirebase.js, authLocal.js, DemoChrome.jsx, main.jsx, index.html, vite.config.js');
