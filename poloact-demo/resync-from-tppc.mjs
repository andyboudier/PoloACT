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
//
// What the copy changes, beyond names and colours:
//   - the club's identity is one block in terms.js (TERMS_CLUB) and one in
//     privacy.js (PRIVACY_CLUB); swapping those rebrands the booking terms,
//     the privacy notice, Home, the dark theme and the public legal pages
//     (scripts/legal-pages.mjs, run by npm run build);
//   - the app's "load the sign-in provider" call goes to auth-provider.js,
//     which has already installed one, never to authFirebase.js (which would
//     start an unconfigured Firebase project in browser-only mode);
//   - booking emails are off: the demo has no server for /api/booking-email.
//     Web push stays off by itself, as no VAPID key is set, and appEnv.js only
//     marks tppc-dev builds, so it does nothing here.
// The demo's two providers (authLocal.js, authFirebase.js) carry what the app
// asks of window.auth — see auth.js — except idToken, which only the clubs'
// server checks.

import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const tppc = process.argv[2];
if (!tppc) {
  console.error('usage: node resync-from-tppc.mjs /path/to/tppc/polo-chukkas-deploy');
  process.exit(1);
}
const from = join(tppc, 'src');
const to = new URL('./src/', import.meta.url).pathname;

// Shared with TPPC verbatim. Every module PoloChukkas.jsx (or one of these)
// imports belongs here, or Vite cannot resolve it — check with
//   grep -ohE "from '\./[A-Za-z]+'|import\('\./[A-Za-z]+'\)" src/*.js src/*.jsx | sort -u
// after a TPPC change that adds a file.
const SHARED = [
  'PoloChukkas.jsx', 'tournamentPdf.js', 'pdfShared.js', 'pdfFonts.js',
  'FixtureBoard.jsx', 'ChukkaBoard.jsx', 'ArenaRollPicker.jsx', 'liveScoreActivity.js',
  'handicap.js', 'stageMode.js', 'auth.js', 'AuthSheet.jsx', 'EntryContact.jsx',
  'groundPins.js', 'notices.js', 'NoticeBanner.jsx', 'lessons.js', 'LessonsBoard.jsx',
  'SignInTest.jsx', 'accountLink.js', 'TermsSheet.jsx', 'RateCardEditor.jsx', 'terms.js',
  'privacy.js', 'HomeDashboard.jsx', 'home.js', 'luxTheme.js', 'AuthActionPage.jsx',
  'emailAction.js', 'bookingEmail.js', 'push.js', 'appEnv.js',
];
const missing = SHARED.filter((f) => !existsSync(join(from, f)));
if (missing.length) {
  console.error(`not in TPPC (renamed or removed? update SHARED): ${missing.join(', ')}`);
  process.exit(1);
}
for (const f of SHARED) copyFileSync(join(from, f), join(to, f));
// Same file, different name: TPPC's Firestore storage becomes the demo's
// Firestore mode. Its own firebase.js supplies the demo project's `db`.
copyFileSync(join(from, 'storage.js'), join(to, 'storage-firestore.js'));
copyFileSync(join(from, 'trophyStore.js'), join(to, 'trophyStore-firestore.js'));
// The public privacy, terms and account-deletion pages are written from
// terms.js and privacy.js by the same script TPPC uses (npm run build runs it).
mkdirSync(new URL('./scripts/', import.meta.url).pathname, { recursive: true });
copyFileSync(join(tppc, 'scripts', 'legal-pages.mjs'), new URL('./scripts/legal-pages.mjs', import.meta.url).pathname);
console.log(`copied ${SHARED.length + 2} shared source files and scripts/legal-pages.mjs`);

// ── Rebrand ────────────────────────────────────────────────────────────
// Every anchor must match exactly once; any that does not is collected and
// the run stops before writing anything, so a half-rebranded demo is never
// left behind. Fix the anchor here, not the output.
const fail = [];
const edits = new Map();
let file = '';
let s = '';
const open = (f) => { file = f; s = edits.has(f) ? edits.get(f) : readFileSync(join(to, f), 'utf8'); };
const close = () => edits.set(file, s);
const sub = (old, next, label) => {
  const n = s.split(old).length - 1;
  if (n !== 1) { fail.push(`${file} — ${label}: ${n} matches`); return; }
  s = s.replace(old, next);
};
// The same, for a whole block found by a pattern (the club blocks).
const block = (re, next, label) => {
  const m = s.match(re);
  if (!m || s.match(new RegExp(re.source, re.flags + 'g')).length !== 1) { fail.push(`${file} — ${label}: ${m ? 'several' : 0} matches`); return; }
  s = s.replace(re, next);
};
const all = (old, next) => { const n = s.split(old).length - 1; s = s.split(old).join(next); return n; };

open('PoloChukkas.jsx');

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

sub(" · Tidworth, Wiltshire</div>", " · Everything here is made up</div>", 'footer place');

// Sign-in. TPPC loads its provider (authFirebase.js) when Home opens; the demo
// has already installed one at boot (auth-provider.js: browser-only, or the
// demo's Firebase project), and its authFirebase.js must not be imported in
// browser-only mode — its firebase.js would start an unconfigured project.
sub("import('./authFirebase').then(m => m.installClubAuth())",
    "import('./auth-provider').then(m => m.installClubAuth())", 'auth loader');

const clubs = all('Tedworth Park Polo Club', 'PoloACT Demo Polo Club');
const files = all('TPPC-chukkas-', 'poloact-demo-chukkas-');
close();
const rebranded = `palette, contact, header, footer, ${clubs} club names, ${files} download prefixes`;

open('SignInTest.jsx');
sub("    import('./authFirebase')", "    import('./auth-provider')", 'sign-in bench loader');
close();

// Booking emails go through the clubs' /api/booking-email, and the demo has no
// server. The demo's providers have no idToken, which already stops it; this
// makes it explicit so a provider gaining one never posts to a 404.
open('bookingEmail.js');
sub("export function bookingEmail(payload) {\n",
    "export function bookingEmail(payload) {\n  if (DEMO_HAS_NO_SERVER) return;\n", 'booking email');
s = s.replace(/^/, '// The PoloACT demo: no server, so no booking emails (resync-from-tppc.mjs).\nconst DEMO_HAS_NO_SERVER = true;\n\n');
close();

// ── The club blocks: terms.js and privacy.js ──────────────────────────
// Both files name the club in one block each (TERMS_CLUB, PRIVACY_CLUB), and
// the screens, the Home dashboard, the dark theme and the public legal pages
// all read from them — so swapping the blocks rebrands all of that. The
// colours are the PoloACT palette above, in its dark form.
open('terms.js');
block(/export const TERMS_CLUB = \{[\s\S]*?\n\};/, `export const TERMS_CLUB = {
  name: 'PoloACT Demo Polo Club', short: 'PoloACT Demo', place: 'a made-up club', slug: 'poloact-demo',
  crest: '/icon-192.png', crestRound: true,
  burgundy: '#1f3d2b',
  colors: {
    bg: '#0e1a12', card: '#16271c', card2: '#1d3224', line: '#2c4334', burg: '#1f3d2b',
    gold: '#a97f45', gold2: '#c6a468', cream: '#f3ede1', muted: '#b0aa98', dim: '#8f8a7a',
  },
};`, 'TERMS_CLUB');
// The clauses that say who and where the club is. Found by clause number so
// a wording change in TPPC's copy does not lose them.
block(/"1\.2 The club is [^"]*",/, '"1.2 The club is PoloACT Demo Polo Club, a demonstration club made up for PoloACT. It has no address, and these terms are a real club’s draft, shown as an example. Email hello@poloact.co.uk.",', 'terms 1.2 (who the club is)');
block(/"1\.3 [^"]*",/, '"1.3 The app is provided for the club by ACT Systems Ltd. Your booking contract would be with the club, not with ACT Systems.",', 'terms 1.3 (who the contract is with)');
all('info@tedworthparkpolo.com', 'hello@poloact.co.uk');
all('through the TPPC app', 'through the club’s app');
all('the TPPC current price list', 'the club’s current price list');
all('Polo Biz Ltd', 'Sample Pony Hire Ltd');
all('Tedworth Park Polo Club', 'PoloACT Demo Polo Club');
close();

open('privacy.js');
block(/export const PRIVACY_CLUB = \{[\s\S]*?\n\};/, `export const PRIVACY_CLUB = {
  controller: 'PoloACT Demo Polo Club',
  address: 'a demonstration club with no address',
  email: 'hello@poloact.co.uk',
  phone: '',
  dbLocation: '',
  waitingList: true,
  retention: { accountYears: 3, playerYears: 2, bookingYears: 2, yearlyCleanup: false },
  controllerConfirmed: true,
  ponySupplier: 'Sample Pony Hire Ltd',
  rateStatus: 'whether you are military or a veteran (for military rates)',
  // The demo sends no notifications and no email: it has no server.
  push: false,
  officeCopies: false,
};`, 'PRIVACY_CLUB');
// The demo has no phone; drop "or phone" rather than print an empty number.
sub(' or phone ${C.phone}.`', '${C.phone ? ` or phone ${C.phone}` : \'\'}.`', 'privacy phone');
close();

// Nothing of TPPC's may survive in the text a visitor reads (comments aside).
for (const f of ['terms.js', 'privacy.js']) {
  const left = edits.get(f).split('\n').filter((l) => !/^\s*\/\//.test(l))
    .filter((l) => /Tedworth|tedworthparkpolo|Tidworth|SP9 7AH|01980|07592|Armed Forces|Polo Biz|\bTPPC\b/.test(l));
  for (const l of left) fail.push(`${f} — still names TPPC: ${l.trim().slice(0, 90)}`);
}

if (fail.length) {
  console.error('\nrebrand failed — TPPC has moved and these anchors need updating:');
  for (const f of fail) console.error('  -', f);
  process.exit(1);
}
for (const [f, text] of edits) writeFileSync(join(to, f), text);
console.log(`rebranded: ${rebranded}`);
console.log('rebranded: booking terms and privacy notice (TERMS_CLUB, PRIVACY_CLUB), sign-in loader, booking emails off');
console.log('\nleft alone: storage-local.js, trophyStore.js (selector), trophyStore-local.js, demoSeed.js, demoReset.js, demoConfig.js, firebase.js, auth-provider.js, authFirebase.js, authLocal.js, DemoChrome.jsx, main.jsx, index.html, vite.config.js');
