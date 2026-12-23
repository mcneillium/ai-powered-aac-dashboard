const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize the Admin SDK
admin.initializeApp();

// New function: Sync a newly created Authentication user to the Realtime Database
exports.syncUserToRealtimeDatabase = functions.auth.user().onCreate(async (user) => {
  const { uid, email, displayName } = user;
  // Use displayName if available, otherwise use the part of the email before '@'
  const name = displayName ? displayName : email.split('@')[0];
  
  const userData = {
    name,
    email,
    createdAt: admin.database.ServerValue.TIMESTAMP
  };

  try {
    await admin.database().ref(`users/${uid}`).set(userData);
  } catch (error) {
    functions.logger.error('Error syncing user to realtime database:', error);
  }
});
