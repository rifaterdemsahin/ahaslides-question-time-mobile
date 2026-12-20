import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { pathToFileURL } from "node:url";
import { Game, deployedAtFromImageRef } from "./lib/game.mjs";

const ROOT = import.meta.dirname;
const PAGES = new Set(["/index.html", "/quiz.html", "/presenter.html", "/mechanics.html", "/test.html", "/styles/theme.css"]);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpeg": "image/jpeg" };

export function loadQuizData() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data/questions.js"), "utf8"), sandbox);
  return {
    courses: JSON.parse(JSON.stringify(sandbox.window.AGENT_QUIZ_COURSES || [])),
    questions: JSON.parse(JSON.stringify(sandbox.window.AGENT_QUIZ_QUESTIONS || []))
  };
}

export function loadQuestions() {
  return loadQuizData().questions;
}

export function loadCourses() {
  return loadQuizData().courses;
}

function loadAzureConfig(env = process.env) {
  const tenantId = env.AZURE_TENANT_ID || "";
  const clientId = env.AZURE_CLIENT_ID || "";
  const clientSecret = env.AZURE_CLIENT_SECRET || "";
  if (!tenantId || !clientId || !clientSecret) return null;
  const allowedEmails = String(env.AZURE_ALLOWED_EMAILS || "info@deliverypilot.net")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return { tenantId, clientId, clientSecret, allowedEmails };
}

function decodeJwtPayload(token) {
  const part = String(token || "").split(".")[1];
  if (!part) return null;
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function parseCookie(header, name) {
  const re = new RegExp(`(?:^|;\\s*)${name}=([^;]+)`);
  return re.exec(header || "")?.[1] || null;
}

export function createApp({
  passcode = "",
  sessionSecret = "",
  azure = null,
  imageRef = "",
  questions = loadQuestions(),
  courses = loadCourses(),
  now = Date.now,
  rand = Math.random,
  fetchImpl = globalThis.fetch
} = {}) {
  const game = new Game(questions, now, courses, rand);
  const deployedAt = deployedAtFromImageRef(imageRef);
  const clients = new Set(); // { res, token, isHost }
  const hits = new Map(); // rate limit buckets
  const cookieKey = sessionSecret || passcode || (azure ? randomBytes(32).toString("hex") : "");
  const hostCookie = cookieKey ? createHmac("sha256", cookieKey).update("host-session").digest("hex") : null;
  const azureEnabled = Boolean(azure && azure.tenantId && azure.clientId && azure.clientSecret);
  const passcodeEnabled = Boolean(passcode);
  const auth = { azureEnabled, passcodeEnabled };

  const same = (a, b) => {
    const digest = (v) => createHmac("sha256", "compare").update(String(v)).digest();
    return timingSafeEqual(digest(a), digest(b));
  };
  const isHost = (req) => {
    const value = parseCookie(req.headers.cookie, "host");
    return Boolean(hostCookie && value && same(value, hostCookie));
  };
  const secureFlag = (req) => (req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "");
  const originOf = (req) => {
    const proto = req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    return `${proto}://${req.headers.host || "localhost"}`;
  };
  const escHtml = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const redirect = (res, location, headers = {}) => {
    const safeLoc = escHtml(location);
    const html = `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${safeLoc}"><p>Redirecting to <a href="${safeLoc}">${safeLoc}</a>...</p>`;
    const buf = Buffer.from(html, "utf8");
    res.writeHead(302, {
      Location: location,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": buf.length,
      "Cache-Control": "no-store",
      ...headers
    });
    res.end(buf);
  };
  const limited = (key, max, windowMs) => {
    const t = now();
    let b = hits.get(key);
    if (!b || b.until <= t) hits.set(key, (b = { n: 0, until: t + windowMs }));
    b.n += 1;
    return b.n > max;
  };
  const sendState = (c) => c.res.write(`event: state\ndata: ${JSON.stringify({ ...game.view(c), deployedAt, auth })}\n\n`);
  const broadcast = (filter = () => true) => {
    for (const c of clients) if (filter(c)) sendState(c);
  };
  const emit = (event, data) => {
    for (const c of clients) c.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };
  const json = (res, status, body, headers = {}) => {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
    res.end(JSON.stringify(body));
  };
  const readBody = async (req) => {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 4096) throw Object.assign(new Error("Request too large"), { status: 413 });
    }
    try {
      const body = JSON.parse(raw || "{}");
      if (body && typeof body === "object") return body;
    } catch {}
    throw Object.assign(new Error("Invalid request"), { status: 400 });
  };

  const hostActions = {
    scope: (b) => game.selectScope(b.courseId, b.moduleId || null),
    select: (b) => game.select(b.questionId),
    reveal: () => game.reveal(),
    close: () => game.close(),
    end: () => game.end(),
    reset: () => game.reset()
  };

  async function handle(req, res) {
    const url = new URL(req.url, "http://localhost");
    const ip = req.headers["fly-client-ip"] || req.socket.remoteAddress;

    if (req.method === "GET" && url.pathname === "/api/events") {
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
      const client = { res, token: url.searchParams.get("token"), isHost: !url.searchParams.has("screen") && isHost(req) };
      clients.add(client);
      res.on("close", () => clients.delete(client));
      return sendState(client);
    }

    if (req.method === "GET" && url.pathname === "/auth/login") {
      if (!azureEnabled) return redirect(res, "/presenter.html?authError=" + encodeURIComponent("Azure login is not configured on this server"));
      const state = randomBytes(16).toString("hex");
      const redirectUri = `${originOf(req)}/auth/callback`;
      const params = new URLSearchParams({
        client_id: azure.clientId,
        response_type: "code",
        redirect_uri: redirectUri,
        response_mode: "query",
        scope: "openid email profile",
        state
      });
      if (azure.allowedEmails.length === 1) params.set("login_hint", azure.allowedEmails[0]);
      const authUrl = `https://login.microsoftonline.com/${encodeURIComponent(azure.tenantId)}/oauth2/v2.0/authorize?${params}`;
      return redirect(res, authUrl, {
        "Set-Cookie": `oauth_state=${state}; Path=/auth/callback; HttpOnly; SameSite=Lax; Max-Age=600${secureFlag(req)}`
      });
    }

    if (req.method === "GET" && url.pathname === "/auth/callback") {
      const clearStateCookie = `oauth_state=; Path=/auth/callback; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag(req)}`;
      if (!azureEnabled) return redirect(res, "/presenter.html?authError=" + encodeURIComponent("Azure login is not configured"), { "Set-Cookie": clearStateCookie });
      const oauthError = url.searchParams.get("error_description") || url.searchParams.get("error");
      if (oauthError) return redirect(res, `/presenter.html?authError=${encodeURIComponent(oauthError.slice(0, 180))}`, { "Set-Cookie": clearStateCookie });

      const expectedState = parseCookie(req.headers.cookie, "oauth_state");
      const receivedState = url.searchParams.get("state") || "";
      const code = url.searchParams.get("code") || "";
      if (!expectedState || !receivedState || !same(expectedState, receivedState) || !code) {
        return redirect(res, "/presenter.html?authError=" + encodeURIComponent("Invalid sign-in state. Please try again."), { "Set-Cookie": clearStateCookie });
      }

      const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(azure.tenantId)}/oauth2/v2.0/token`;
      const body = new URLSearchParams({
        client_id: azure.clientId,
        client_secret: azure.clientSecret,
        code,
        redirect_uri: `${originOf(req)}/auth/callback`,
        grant_type: "authorization_code",
        scope: "openid email profile"
      });
      let tokenRes;
      let tokenData = {};
      try {
        tokenRes = await fetchImpl(tokenUrl, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
          signal: AbortSignal.timeout(10000)
        });
        tokenData = await tokenRes.json().catch(() => ({}));
      } catch (err) {
        console.error("Azure token exchange failed:", err.message);
        return redirect(res, "/presenter.html?authError=" + encodeURIComponent("Could not reach Microsoft sign-in. Please try again."), { "Set-Cookie": clearStateCookie });
      }
      if (!tokenRes.ok) {
        const msg = tokenData.error_description || tokenData.error || `HTTP ${tokenRes.status}`;
        console.error("Azure token endpoint error:", tokenRes.status, tokenData.error || "");
        return redirect(res, `/presenter.html?authError=${encodeURIComponent(msg.slice(0, 180))}`, { "Set-Cookie": clearStateCookie });
      }
      const claims = decodeJwtPayload(tokenData.id_token);
      if (!claims || claims.aud !== azure.clientId || claims.tid !== azure.tenantId || (claims.exp && claims.exp * 1000 < now())) {
        console.error("Azure ID token validation failed:", { hasClaims: Boolean(claims), audMatch: claims?.aud === azure.clientId, tidMatch: claims?.tid === azure.tenantId });
        return redirect(res, "/presenter.html?authError=" + encodeURIComponent("Microsoft sign-in failed. Please try again."), { "Set-Cookie": clearStateCookie });
      }
      const email = String(claims.preferred_username || claims.email || claims.upn || "").trim().toLowerCase();
      if (!email || !azure.allowedEmails.includes(email)) {
        return redirect(res, "/presenter.html?authError=" + encodeURIComponent(`Account ${email || "unknown"} is not authorized as instructor.`), { "Set-Cookie": clearStateCookie });
      }
      return redirect(res, "/presenter.html", {
        "Set-Cookie": [
          clearStateCookie,
          `host=${hostCookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200${secureFlag(req)}`
        ]
      });
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/")) {
      const body = await readBody(req);
      const action = url.pathname.slice(5);
      if (action === "host/login") {
        if (!passcodeEnabled) return json(res, 503, { error: "HOST_PASSCODE is not set on the server" });
        if (limited(`login:${ip}`, 10, 600000)) return json(res, 429, { error: "Too many attempts. Try again in 10 minutes." });
        if (!same(body.passcode ?? "", passcode)) return json(res, 401, { error: "Wrong passcode" });
        hits.delete(`login:${ip}`);
        return json(res, 200, { ok: true }, { "Set-Cookie": `host=${hostCookie}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${secureFlag(req)}` });
      }
      if (action === "host/logout") {
        return json(res, 200, { ok: true }, { "Set-Cookie": `host=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureFlag(req)}` });
      }
      if (action.startsWith("host/")) {
        const run = Object.hasOwn(hostActions, action.slice(5)) && hostActions[action.slice(5)];
        if (!run) return json(res, 404, { error: "Not found" });
        if (!isHost(req)) return json(res, 401, { error: "Please sign in as the instructor" });
        run(body);
        broadcast();
        return json(res, 200, { ok: true });
      }
      if (action === "join") {
        // Generous: a whole classroom can share one address
        if (limited(`join:${ip}`, 300, 60000)) return json(res, 429, { error: "Too many players joining. Try again in a minute." });
        const token = game.join(body.name, body.avatar);
        broadcast((c) => c.isHost || !c.token);
        return json(res, 200, { token });
      }
      const player = game.players.get(body.token);
      if (!player) return json(res, 401, { error: "Please join again" });
      if (action === "answer") {
        game.answer(body.token, body.round, body.option);
        broadcast((c) => c.isHost || !c.token || c.token === body.token);
        return json(res, 200, { ok: true });
      }
      if (action === "reaction" || action === "chat") {
        if (limited(`${action}:${body.token}`, action === "chat" ? 5 : 20, 5000)) return json(res, 429, { error: "Slow down a little" });
        if (action === "reaction") {
          game.react(body.emoji);
          emit("reactions", game.reactions);
        } else {
          const text = String(body.text || "").trim().slice(0, 300);
          if (text) emit("chat", { sender: player.name, text });
        }
        return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: "Not found" });
    }

    if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Method not allowed" });
    const file = url.pathname === "/" ? "/index.html" : url.pathname;
    if (!PAGES.has(file) && !/^\/assets\/reference\/[\w-]+\.jpeg$/.test(file)) return json(res, 404, { error: "Not found" });
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) return json(res, 404, { error: "Not found" });
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file)],
      "Cache-Control": file.endsWith(".jpeg") ? "public, max-age=86400" : "no-cache",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "SAMEORIGIN"
    });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(full).pipe(res);
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (!err.status) console.error(err);
      if (res.headersSent) res.destroy();
      else json(res, err.status || 500, { error: err.status ? err.message : "Server error" });
    });
  });
  const heartbeat = setInterval(() => {
    for (const c of clients) c.res.write(": keep-alive\n\n");
    for (const [k, b] of hits) if (b.until <= now()) hits.delete(k);
  }, 20000);
  server.on("close", () => clearInterval(heartbeat));
  return { server, game };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { server } = createApp({
    passcode: process.env.HOST_PASSCODE,
    sessionSecret: process.env.SESSION_SECRET,
    azure: loadAzureConfig(process.env),
    imageRef: process.env.FLY_IMAGE_REF
  });
  const port = Number(process.env.PORT || 8080);
  server.listen(port, "0.0.0.0", () => console.log(`Listening on http://localhost:${port}`));
  for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => process.exit(0));
}
