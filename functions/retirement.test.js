const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const {once} = require("node:events");
const api = require("./index");

test("only the private v2 retirement endpoint is exported", () => {
  assert.deepEqual(Object.keys(api), ["setUserPassword"]);
  const endpoint = api.setUserPassword.__endpoint;
  assert.equal(endpoint.platform, "gcfv2");
  assert.deepEqual(endpoint.region, ["us-central1"]);
  assert.deepEqual(endpoint.httpsTrigger.invoker, ["private"]);
});

test("the real SDK returns an empty 410 over loopback", async (t) => {
  const server = http.createServer((req, res) => {
    // Supply the two Express response helpers used by the SDK and handler.
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.set = res.setHeader.bind(res);
    return api.setUserPassword(req, res);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  for (const method of ["GET", "POST", "OPTIONS", "DELETE"]) {
    const response = await fetch(url, {
      method,
      body: method === "POST" ? "synthetic input" : undefined,
      signal: AbortSignal.timeout(3000),
    });
    assert.equal(response.status, 410);
    assert.equal(await response.text(), "");
    assert.equal(response.headers.has("access-control-allow-origin"), false);
  }
});
