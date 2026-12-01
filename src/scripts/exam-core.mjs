import { DURATION_MS, EXAM_VERSION } from '../data/questions.mjs';
export function shuffled(ids, random = Math.random) {
  const result = [...ids];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function validAttempt(a, exam) {
  if (!a || a.version !== EXAM_VERSION || a.examId !== exam.id ||
      !Number.isFinite(a.startedAt) || !Number.isFinite(a.deadline) ||
      a.deadline - a.startedAt !== DURATION_MS ||
      !Array.isArray(a.order) || a.order.length !== exam.questions.length ||
      new Set(a.order).size !== a.order.length ||
      !a.order.every(id => exam.questions.some(q => q.id === id)) ||
      !a.answers || typeof a.answers !== 'object' || Array.isArray(a.answers) ||
      !Object.entries(a.answers).every(([id, value]) => a.order.includes(id) && Number.isInteger(value) && value >= 0 && value <= 3) ||
      !Array.isArray(a.flags) || !a.flags.every(id => a.order.includes(id)) ||
      !Number.isInteger(a.current) || a.current < 0 || a.current >= a.order.length ||
      !Number.isFinite(a.updatedAt) ||
      (a.finishedAt !== null && !Number.isFinite(a.finishedAt))) return false;
  return true;
}
export function createAttempt(exam, now = Date.now()) {
  return {
    version: EXAM_VERSION, examId: exam.id, startedAt: now, deadline: now + DURATION_MS,
    order: shuffled(exam.questions.map(q => q.id)), answers: {}, flags: [],
    current: 0, finishedAt: null, reason: null, updatedAt: now,
  };
}
export function remaining(a, now = Date.now()) { return Math.max(0, a.deadline - now); }
export function scoreAttempt(a, exam) {
  const correct = exam.questions.filter(q => a.answers[q.id] === q.answer).length;
  const answered = Object.keys(a.answers).length;
  return { correct, wrong: answered - correct, empty: exam.questions.length - answered, percent: correct / exam.questions.length * 100 };
}
export function finishAttempt(a, reason, now = Date.now()) {
  if (a.finishedAt !== null) return a;
  return { ...a, finishedAt: Math.min(now, a.deadline), reason, updatedAt: now };
}
