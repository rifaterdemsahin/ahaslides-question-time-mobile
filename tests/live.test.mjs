import test from "node:test";
import assert from "node:assert/strict";
import { createApp, loadQuestions } from "../server.mjs";
import { deployedAtFromImageRef } from "../lib/game.mjs";

const QUESTIONS = loadQuestions();

async function start(t) {
  const clock = { ms: 1_000_000 };
  const { server } = createApp({ passcode: "test-pass", now: () => clock.ms });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body = {}, cookie = "") =>
    fetch(`${base}/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json", cookie }, body: JSON.stringify(body) });
  const view = async (query = "", cookie = "") => {
    const res = await fetch(`${base}/api/events${query}`, { headers: { cookie } });
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let raw = "";
    while (!raw.includes("\n\n")) raw += (await reader.read()).value;
    await reader.cancel();
    return { raw, ...JSON.parse(raw.split("data: ")[1].split("\n")[0]) };
  };
  const login = await post("host/login", { passcode: "test-pass" });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const join = async (name) => (await (await post("join", { name })).json()).token;
  return { base, post, view, cookie, join, clock };
}

test("Live: audience sees only the question the instructor selected", async (t) => {
  const { post, view, cookie, join } = await start(t);
  const token = await join("Ada");
  assert.equal((await view(`?token=${token}`)).question, null);

  const picked = QUESTIONS[6]; // out of order on purpose
  assert.equal((await post("host/select", { questionId: picked.id }, cookie)).status, 200);
  for (const query of [`?token=${token}`, "", "?screen"]) {
    const seen = await view(query);
    assert.equal(seen.question.text, picked.question);
    assert.equal(seen.host, undefined);
    assert.equal(seen.question.correctIndex, undefined);
    assert.ok(!seen.raw.includes(picked.explanation));
    for (const other of QUESTIONS.filter((q) => q !== picked)) assert.ok(!seen.raw.includes(other.question));
  }
  assert.equal((await view("?screen", cookie)).host, undefined, "projector view hides the list even when signed in");
  assert.equal((await view("", cookie)).host.questions.length, 28);

  await post("host/close", {}, cookie);
  assert.equal((await view(`?token=${token}`)).question, null);
});

test("Live: only the signed-in instructor can control the quiz", async (t) => {
  const { post, view } = await start(t);
  for (const action of ["scope", "select", "reveal", "close", "end", "reset"]) {
    assert.equal((await post(`host/${action}`, { questionId: 1, courseId: "ai-agent-basics" })).status, 401);
    assert.equal((await post(`host/${action}`, { questionId: 1, courseId: "ai-agent-basics" }, "host=abc123")).status, 401);
  }
  assert.equal((await view()).phase, "waiting");
  let last;
  for (let i = 0; i < 11; i++) last = (await post("host/login", { passcode: "wrong" })).status;
  assert.equal(last, 429);
});

test("Live: server never serves the question bank or source", async (t) => {
  const { base } = await start(t);
  for (const p of ["/data/questions.js", "/server.mjs", "/lib/game.mjs", "/package.json", "/assets/reference/..%2f..%2fserver.mjs"])
    assert.equal((await fetch(base + p)).status, 404, p);
  for (const p of ["/", "/quiz.html", "/presenter.html", "/mechanics.html", "/test.html", "/styles/theme.css", "/assets/reference/screen-01.jpeg"])
    assert.equal((await fetch(base + p)).status, 200, p);
});

test("Live: answers are scored once at reveal, and late or stale answers are refused", async (t) => {
  const { post, view, cookie, join, clock } = await start(t);
  const [ada, bob, cy] = [await join("Ada"), await join("Bob"), await join("Cy")];
  const q = QUESTIONS[0];
  await post("host/select", { questionId: q.id }, cookie);
  const firstView = await view();
  const { round } = firstView;
  const correctText = q.options[q.correctIndex];
  const shuffledCorrect = firstView.question.options.indexOf(correctText);
  assert.ok(shuffledCorrect >= 0, "correct answer text must be present in shuffled options");
  clock.ms += 2000;
  assert.equal((await post("answer", { token: ada, round, option: shuffledCorrect })).status, 200);
  assert.equal((await post("answer", { token: ada, round, option: 0 })).status, 409);
  assert.equal((await post("answer", { token: bob, round: round - 1, option: 0 })).status, 409);
  assert.equal((await post("answer", { token: bob, round, option: (shuffledCorrect + 1) % 4 })).status, 200);
  clock.ms += 19000;
  assert.equal((await post("answer", { token: cy, round, option: shuffledCorrect })).status, 409);

  await post("host/reveal", {}, cookie);
  assert.equal((await post("host/reveal", {}, cookie)).status, 409);
  const seen = await view(`?token=${ada}`);
  assert.equal(seen.question.correctIndex, shuffledCorrect);
  assert.equal(seen.question.options[seen.question.correctIndex], correctText);
  assert.equal(seen.question.votes[shuffledCorrect], 1);
  assert.equal(seen.me.points, 90);

  // Asking again replaces the earlier score instead of adding to it
  await post("host/select", { questionId: q.id }, cookie);
  await post("host/reveal", {}, cookie);
  assert.equal((await view(`?token=${ada}`)).me.score, 0);

  await post("host/end", {}, cookie);
  const end = await view(`?token=${bob}`);
  assert.equal(end.leaderboard.length, 3);
  assert.equal(end.me.review.length, 1);
  assert.equal(end.me.review[0].correct, correctText);
  assert.ok(!end.raw.includes(ada), "player tokens stay private");
});

test("Live: option order is shuffled per round so the answer position varies", async () => {
  const { Game } = await import("../lib/game.mjs");
  const positions = new Set();
  const game = new Game(QUESTIONS, () => 1_000_000, []);
  const q = QUESTIONS[0];
  const correctText = q.options[q.correctIndex];
  for (let i = 0; i < 40; i++) {
    game.select(q.id);
    const v = game.view();
    assert.equal(v.question.options.length, 4);
    positions.add(v.question.options.indexOf(correctText));
  }
  assert.equal(positions.size, 4, "correct answer should appear across all 4 positions");
});

test("Live: instructor can select the current course and module", async (t) => {
  const { post, view, cookie, join } = await start(t);
  const token = await join("Ada");

  const initialHost = await view("", cookie);
  assert.equal(initialHost.host.currentCourseId, "ai-agent-basics");
  assert.equal(initialHost.host.currentModuleId, null);
  assert.equal(initialHost.scope.courseTitle, "AI Agent Basics");
  assert.equal(initialHost.scope.moduleTitle, null);

  assert.equal((await post("host/scope", { courseId: "missing" }, cookie)).status, 400);
  assert.equal((await post("host/scope", { courseId: "ai-agent-basics", moduleId: "missing" }, cookie)).status, 400);
  assert.equal((await post("host/scope", { courseId: "ai-agent-basics", moduleId: "memory-and-rag" }, cookie)).status, 200);

  const playerView = await view(`?token=${token}`);
  assert.equal(playerView.scope.courseId, "ai-agent-basics");
  assert.equal(playerView.scope.moduleId, "memory-and-rag");
  assert.equal(playerView.scope.moduleTitle, "Module 2: Memory & Knowledge");
  assert.equal(playerView.host, undefined);
  assert.ok(!playerView.raw.includes(QUESTIONS[0].question), "selecting a module never leaks questions");

  const hostView = await view("", cookie);
  assert.equal(hostView.host.currentModuleId, "memory-and-rag");
  assert.equal(hostView.host.questions.filter((q) => q.moduleId === "memory-and-rag").length, 3);
});

test("Live: Azure Entra ID login authorizes only allowed instructor email", async (t) => {
  const azure = {
    tenantId: "tenant-123",
    clientId: "client-456",
    clientSecret: "secret-789",
    allowedEmails: ["info@deliverypilot.net"]
  };
  let nextEmail = "other@example.com";
  const makeJwt = (payload) => `h.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.s`;
  const fakeFetch = async () => ({
    ok: true,
    json: async () => ({
      id_token: makeJwt({
        aud: azure.clientId,
        tid: azure.tenantId,
        exp: Math.floor(Date.now() / 1000) + 3600,
        preferred_username: nextEmail
      })
    })
  });
  const { server } = createApp({ azure, sessionSecret: "s3cr3t", fetchImpl: fakeFetch });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;

  // 1. Login redirects to Microsoft with login_hint
  const loginRes = await fetch(`${base}/auth/login`, { redirect: "manual" });
  assert.equal(loginRes.status, 302);
  const location = new URL(loginRes.headers.get("location"));
  assert.equal(location.origin, "https://login.microsoftonline.com");
  assert.equal(location.pathname, "/tenant-123/oauth2/v2.0/authorize");
  assert.equal(location.searchParams.get("client_id"), azure.clientId);
  assert.equal(location.searchParams.get("login_hint"), "info@deliverypilot.net");
  const state = location.searchParams.get("state");
  const stateCookie = loginRes.headers.get("set-cookie").split(";")[0];

  // 2. Mismatched state is rejected
  const badState = await fetch(`${base}/auth/callback?code=abc&state=wrong`, {
    redirect: "manual",
    headers: { cookie: stateCookie }
  });
  assert.equal(badState.status, 302);
  assert.ok(badState.headers.get("location").includes("authError="));

  // 3. Unauthorized email is rejected
  const denied = await fetch(`${base}/auth/callback?code=abc&state=${state}`, {
    redirect: "manual",
    headers: { cookie: stateCookie }
  });
  assert.equal(denied.status, 302);
  assert.ok(denied.headers.get("location").includes("not%20authorized"));

  // 4. Allowed email (info@deliverypilot.net) receives host session cookie
  nextEmail = "info@deliverypilot.net";
  const ok = await fetch(`${base}/auth/callback?code=abc&state=${state}`, {
    redirect: "manual",
    headers: { cookie: stateCookie }
  });
  assert.equal(ok.status, 302);
  assert.equal(ok.headers.get("location"), "/presenter.html");
  const cookies = ok.headers.getSetCookie();
  const hostCookie = cookies.find((c) => c.startsWith("host=")).split(";")[0];
  const scopeRes = await fetch(`${base}/api/host/scope`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: hostCookie },
    body: JSON.stringify({ courseId: "ai-agent-basics", moduleId: "agent-foundations" })
  });
  assert.equal(scopeRes.status, 200);
});

test("Live: deploy time is read from the Fly image reference", () => {
  const ref = "registry.fly.io/ahaslides-question-time-mobile:deployment-01MA9FABNDMPSFQB224KH0BH3R";
  assert.equal(deployedAtFromImageRef(ref), "2026-12-20T10:17:51.533Z");
  assert.equal(deployedAtFromImageRef(undefined), null);
});
