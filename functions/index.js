const {onRequest} = require("firebase-functions/v2/https");

// Retirement stub only. Never accept passwords or call the Admin SDK.
exports.setUserPassword = onRequest({
  region: "us-central1",
  invoker: "private",
}, (_request, response) => {
  response.status(410).end();
});
