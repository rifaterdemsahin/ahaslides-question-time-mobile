import { randomUUID } from "node:crypto";

export const QUESTION_DURATION_MS = 20000;
const GRACE_MS = 600; // network delay allowance for answers sent at the last moment
const MAX_PLAYERS = 1000;
export const EMOJIS = ["👍", "❤️", "😆", "😮", "😢"];

export function scoreAnswer({ isCorrect, ratioRemaining, streakBefore }) {
  if (!isCorrect) return { points: 0, newStreak: 0 };
  const newStreak = streakBefore + 1;
  const base = Math.max(10, Math.round(ratioRemaining * 100));
  return { points: Math.min(100, base + (newStreak - 1) * 5), newStreak };
}

/** Fly image tags end in a ULID whose first 10 characters are the deploy time. */
export function deployedAtFromImageRef(ref) {
  const id = /:deployment-([0-9A-HJKMNP-TV-Z]{26})/i.exec(ref || "")?.[1];
  if (!id) return null;
  let ms = 0;
  for (const c of id.slice(0, 10).toUpperCase()) ms = ms * 32 + "0123456789ABCDEFGHJKMNPQRSTVWXYZ".indexOf(c);
  return new Date(ms).toISOString();
}

const fail = (status, message) => Object.assign(new Error(message), { status });

export function shuffleIndices(length, rand = Math.random) {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export class Game {
  constructor(questions, now = Date.now, courses = [], rand = Math.random) {
    this.questions = questions;
    this.courses = courses;
    this.now = now;
    this.rand = rand;
    this.players = new Map();
    this.currentCourseId = courses[0]?.id ?? null;
    this.currentModuleId = null; // null means all modules in the current course
    this.reset();
  }

  reset() {
    this.phase = "waiting"; // waiting | question | reveal | ended
    this.question = null;
    this.optionOrder = [];
    this.round = (this.round || 0) + 1;
    this.startedAt = 0;
    this.asked = new Set();
    this.reactions = Object.fromEntries(EMOJIS.map((e) => [e, 0]));
    for (const p of this.players.values()) Object.assign(p, { streak: 0, bestStreak: 0, answers: new Map(), pending: null });
  }

  join(name, avatar) {
    if (this.players.size >= MAX_PLAYERS) throw fail(503, "The session is full");
    const token = randomUUID();
    this.players.set(token, {
      name: String(name || "").trim().slice(0, 40) || "Agent Builder",
      avatar: String(avatar || "🤖").slice(0, 8),
      streak: 0, bestStreak: 0, answers: new Map(), pending: null
    });
    return token;
  }

  selectScope(courseId, moduleId = null) {
    const course = this.courses.find((c) => c.id === courseId);
    if (!course) throw fail(400, "Unknown course");
    if (moduleId) {
      const mod = course.modules.find((m) => m.id === moduleId);
      if (!mod) throw fail(400, "Unknown module");
      this.currentModuleId = mod.id;
    } else {
      this.currentModuleId = null;
    }
    this.currentCourseId = course.id;
  }

  currentScope() {
    const course = this.courses.find((c) => c.id === this.currentCourseId);
    if (!course) return null;
    const mod = this.currentModuleId ? course.modules.find((m) => m.id === this.currentModuleId) : null;
    return {
      courseId: course.id,
      courseTitle: course.title,
      moduleId: mod?.id ?? null,
      moduleTitle: mod?.title ?? null
    };
  }

  select(questionId) {
    const q = this.questions.find((x) => x.id === questionId);
    if (!q) throw fail(400, "Unknown question");
    this.clearPending();
    this.question = q;
    this.optionOrder = shuffleIndices(q.options.length, this.rand);
    this.phase = "question";
    this.round += 1;
    this.startedAt = this.now();
  }

  clearPending() {
    for (const p of this.players.values()) p.pending = null;
  }

  answer(token, round, option) {
    const p = this.players.get(token);
    if (!p) throw fail(401, "Please join again");
    const elapsed = this.now() - this.startedAt;
    if (this.phase !== "question" || round !== this.round) throw fail(409, "This question is closed");
    if (elapsed > QUESTION_DURATION_MS + GRACE_MS) throw fail(409, "Time is up");
    if (p.pending) throw fail(409, "You already answered");
    if (!Number.isInteger(option) || option < 0 || option >= this.question.options.length) throw fail(400, "Unknown option");
    p.pending = { option, ratio: Math.max(0, 1 - elapsed / QUESTION_DURATION_MS) };
  }

  reveal() {
    if (this.phase !== "question") throw fail(409, "No question is live");
    const q = this.question;
    const correctShuffled = this.optionOrder.indexOf(q.correctIndex);
    for (const p of this.players.values()) {
      const pickedShuffled = p.pending?.option ?? null;
      const pickedOriginal = pickedShuffled === null ? null : this.optionOrder[pickedShuffled];
      const isCorrect = pickedShuffled === correctShuffled;
      const { points, newStreak } = scoreAnswer({ isCorrect, ratioRemaining: p.pending?.ratio ?? 0, streakBefore: p.streak });
      p.streak = newStreak;
      p.bestStreak = Math.max(p.bestStreak, newStreak);
      p.answers.set(q.id, { option: pickedOriginal, isCorrect, points });
    }
    this.asked.add(q.id);
    this.phase = "reveal";
  }

  close() {
    this.clearPending();
    this.question = null;
    this.optionOrder = [];
    this.phase = "waiting";
  }

  end() {
    this.close();
    this.phase = "ended";
  }

  react(emoji) {
    if (!EMOJIS.includes(emoji)) throw fail(400, "Unknown reaction");
    this.reactions[emoji] += 1;
  }

  score(p) {
    let total = 0;
    for (const a of p.answers.values()) total += a.points;
    return total;
  }

  leaderboard() {
    return [...this.players.entries()]
      .map(([token, p]) => ({ token, name: p.name, avatar: p.avatar, score: this.score(p) }))
      .sort((a, b) => b.score - a.score);
  }

  /** What one viewer may see. Never includes other questions or an unrevealed answer unless isHost. */
  view({ token = null, isHost = false } = {}) {
    const q = this.question;
    const revealed = this.phase === "reveal";
    const players = [...this.players.values()];
    const out = {
      phase: this.phase,
      round: this.round,
      playerCount: players.length,
      answeredCount: players.filter((p) => p.pending).length,
      reactions: this.reactions,
      scope: this.currentScope(),
      question: null,
      me: null
    };
    if (q) {
      const order = this.optionOrder.length === q.options.length ? this.optionOrder : q.options.map((_, i) => i);
      out.question = { text: q.question, options: order.map((i) => q.options[i]) };
      out.remainingMs = Math.max(0, QUESTION_DURATION_MS - (this.now() - this.startedAt));
      out.durationMs = QUESTION_DURATION_MS;
      if (revealed) {
        const votes = order.map(() => 0);
        for (const p of players) if (p.pending) votes[p.pending.option] += 1;
        Object.assign(out.question, { correctIndex: order.indexOf(q.correctIndex), explanation: q.explanation, votes });
      }
    }
    const me = token && this.players.get(token);
    if (me) {
      out.me = { name: me.name, avatar: me.avatar, option: me.pending?.option ?? null, score: this.score(me), streak: me.streak, bestStreak: me.bestStreak };
      if (revealed) out.me.points = me.answers.get(q.id)?.points ?? 0;
    }
    if (this.phase === "ended") {
      const board = this.leaderboard();
      out.leaderboard = board.slice(0, 10).map(({ token: t, ...row }, i) => ({ ...row, rank: i + 1, me: t === token }));
      if (me) {
        out.me.rank = board.findIndex((r) => r.token === token) + 1;
        const answers = [...me.answers.entries()];
        out.me.accuracy = this.asked.size ? Math.round((answers.filter(([, a]) => a.isCorrect).length / this.asked.size) * 100) : 0;
        out.me.review = answers.map(([id, a]) => {
          const item = this.questions.find((x) => x.id === id);
          return { question: item.question, answer: a.option === null ? null : item.options[a.option], correct: item.options[item.correctIndex], isCorrect: a.isCorrect, points: a.points };
        });
      }
    }
    if (isHost) {
      out.host = {
        liveId: q?.id ?? null,
        courses: this.courses,
        currentCourseId: this.currentCourseId,
        currentModuleId: this.currentModuleId,
        questions: this.questions.map((x) => ({
          id: x.id,
          text: x.question,
          courseId: x.courseId ?? null,
          moduleId: x.moduleId ?? null,
          asked: this.asked.has(x.id)
        })),
        players: players.slice(0, 60).map((p) => ({ name: p.name, avatar: p.avatar }))
      };
    }
    return out;
  }
}
