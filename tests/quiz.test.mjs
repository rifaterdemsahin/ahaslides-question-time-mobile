import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { scoreAnswer } from "../lib/game.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");

function loadQuestionsContext() {
  const code = fs.readFileSync(path.join(ROOT, "data/questions.js"), "utf8");
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox.window;
}

const calculateQuestionPoints = scoreAnswer;

test("Unit: question bank loads 28 valid AI Agent questions across 2 courses", () => {
  const win = loadQuestionsContext();
  assert.equal(win.AGENT_QUIZ_QUESTIONS.length, 28);
  assert.equal(win.AGENT_QUIZ_COURSES.length, 2);
  assert.ok(win.AGENT_AVATARS.length >= 8);
  assert.ok(win.SIMULATED_PLAYERS.length >= 5);

  for (const q of win.AGENT_QUIZ_QUESTIONS) {
    assert.equal(typeof q.id, "number");
    assert.ok(q.question.length > 15, `Question ${q.id} too short`);
    assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `Question ${q.id} invalid correctIndex`);
    assert.ok(q.explanation.length > 20, `Question ${q.id} needs an explanation`);
    assert.equal(q.simulatedVotes.length, 4, `Question ${q.id} needs 4 simulatedVotes`);
  }
});

test("Unit: courses and modules group all questions cleanly", () => {
  const win = loadQuestionsContext();
  assert.ok(Array.isArray(win.AGENT_QUIZ_COURSES) && win.AGENT_QUIZ_COURSES.length >= 1);
  const courseMap = new Map();
  for (const c of win.AGENT_QUIZ_COURSES) {
    assert.ok(c.id && c.title);
    assert.ok(Array.isArray(c.modules) && c.modules.length >= 1);
    const modIds = new Set(c.modules.map((m) => m.id));
    assert.equal(modIds.size, c.modules.length, `Duplicate module id in course ${c.id}`);
    courseMap.set(c.id, modIds);
  }
  for (const q of win.AGENT_QUIZ_QUESTIONS) {
    assert.ok(courseMap.has(q.courseId), `Question ${q.id} has unknown courseId "${q.courseId}"`);
    assert.ok(courseMap.get(q.courseId).has(q.moduleId), `Question ${q.id} has unknown moduleId "${q.moduleId}"`);
  }
  const byab = win.AGENT_QUIZ_COURSES.find((c) => c.id === "building-your-agents-for-business");
  assert.ok(byab, "Missing Building Your Agents for Business course");
  assert.equal(byab.modules.length, 10);
  assert.equal(win.AGENT_QUIZ_QUESTIONS.filter((q) => q.courseId === byab.id).length, 18);
  assert.equal(win.AGENT_QUIZ_QUESTIONS.filter((q) => q.moduleId === "byab-02-bottlenecks").length, 9);
});

test("Unit: speed-decay scoring and streak bonus math (0p-100p)", () => {
  // Fast first answer
  const first = calculateQuestionPoints({ isCorrect: true, ratioRemaining: 0.9, streakBefore: 0 });
  assert.equal(first.points, 90);
  assert.equal(first.newStreak, 1);

  // Second in a row at 60% time -> 60 + 5 = 65 (matches AhaSlides +65 screenshot!)
  const second = calculateQuestionPoints({ isCorrect: true, ratioRemaining: 0.6, streakBefore: first.newStreak });
  assert.equal(second.points, 65);
  assert.equal(second.newStreak, 2);

  // Clamped at 100p max
  const capped = calculateQuestionPoints({ isCorrect: true, ratioRemaining: 0.98, streakBefore: 4 });
  assert.equal(capped.points, 100);

  // Wrong answer resets streak
  const wrong = calculateQuestionPoints({ isCorrect: false, ratioRemaining: 0.8, streakBefore: 3 });
  assert.equal(wrong.points, 0);
  assert.equal(wrong.newStreak, 0);
});

test("Unit: all HTML pages and referenced assets exist", () => {
  const htmlFiles = ["index.html", "quiz.html", "presenter.html", "mechanics.html", "test.html"];
  for (const file of htmlFiles) {
    const full = path.join(ROOT, file);
    assert.ok(fs.existsSync(full), `Missing HTML file: ${file}`);
    const content = fs.readFileSync(full, "utf8");
    const imgMatches = [...content.matchAll(/src="(assets\/[^"]+)"/g)];
    for (const m of imgMatches) {
      assert.ok(fs.existsSync(path.join(ROOT, m[1])), `Broken image link in ${file}: ${m[1]}`);
    }
  }

  // Specifically verify last 2 images are featured in mechanics.html
  const mechanicsHtml = fs.readFileSync(path.join(ROOT, "mechanics.html"), "utf8");
  assert.ok(mechanicsHtml.includes("assets/reference/screen-13.jpeg"));
  assert.ok(mechanicsHtml.includes("assets/reference/screen-14.jpeg"));
});

test("Eval: AI Agent Basics curriculum covers all core agent builder concepts", () => {
  const { AGENT_QUIZ_QUESTIONS } = loadQuestionsContext();
  const corpus = AGENT_QUIZ_QUESTIONS.map((q) => `${q.question} ${q.options[q.correctIndex]} ${q.explanation}`).join(" ").toLowerCase();

  const requiredConcepts = [
    "observe",
    "tool",
    "memory",
    "rag",
    "react",
    "max_iterations",
    "prompt injection",
    "mcp",
    "multi-agent",
    "evals"
  ];

  for (const concept of requiredConcepts) {
    assert.ok(corpus.includes(concept), `Eval failed: missing AI agent concept "${concept}"`);
  }
});

test("Eval: every question has 4 distinct options and no duplicate questions", () => {
  const { AGENT_QUIZ_QUESTIONS } = loadQuestionsContext();
  const seenQuestions = new Set();
  for (const q of AGENT_QUIZ_QUESTIONS) {
    assert.ok(!seenQuestions.has(q.question), `Duplicate question: ${q.question}`);
    seenQuestions.add(q.question);
    const uniqueOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
    assert.equal(uniqueOpts.size, 4, `Question ${q.id} has duplicate options`);
  }
});
