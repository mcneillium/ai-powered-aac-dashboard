import { getAuth } from 'firebase/auth';
import { ref, push } from 'firebase/database';
import { db } from '../firebaseConfig';
import { DB_PATHS } from '../shared/schema';

// Opt-in diagnostic calls only. Keep the payload compatible with both the
// deployed rules (which reject source) and the proposed timestamp index.
export async function logEvent(action, metadata = {}) {
  const uid = getAuth().currentUser?.uid;
  if (!uid || typeof action !== 'string' || !action.trim() || action.length > 200) return false;
  const logEntry = {
    targetUserId: uid,
    carerId: uid,
    action,
    timestamp: Date.now(),
    level: 'INFO',
  };
  if (Number.isSafeInteger(metadata?.count) && metadata.count >= 0) {
    logEntry.count = metadata.count;
  }
  try {
    await push(ref(db, DB_PATHS.USER_LOGS + '/' + uid), logEntry);
    return true;
  } catch {
    // A shared browser must not retain details or retry under another user.
    return false;
  }
}
