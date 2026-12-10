// Installs the demo's sign-in provider on window.auth before the app renders.
// Real Firebase Auth when the project is configured; otherwise the
// browser-only stand-in. See demoConfig.js for the switch.
import { firebaseConfigured } from './demoConfig';

export async function installAuth() {
  if (firebaseConfigured) {
    const { installFirebaseAuth } = await import('./authFirebase');
    return installFirebaseAuth();
  }
  const { installLocalAuth } = await import('./authLocal');
  return installLocalAuth();
}

// The shared app asks for its sign-in provider when Home opens (TPPC loads
// its authFirebase.js there; resync-from-tppc.mjs points that call here).
// The demo installed its provider at boot, before the app rendered, so there
// is nothing left to load — and this file, unlike authFirebase.js, is safe to
// import in browser-only mode. SIGN_IN_LIVE tells the Lessons tab's sign-in
// bench that sign-in really is on here.
export const SIGN_IN_LIVE = true;
export const installClubAuth = () => Promise.resolve(window.auth);
