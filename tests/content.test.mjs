import test from 'node:test';
import assert from 'node:assert/strict';
import { exams, DURATION_MS } from '../src/data/questions.mjs';
import { createAttempt, validAttempt, remaining, scoreAttempt, finishAttempt, shuffled } from '../src/scripts/exam-core.mjs';
test('two distinct 40-question packets with nine chapters, four options, and explanations', () => {
  assert.equal(exams.length, 2);
  const ids = new Set(), prompts = new Set();
  for (const exam of exams) {
    assert.equal(exam.questions.length, 40);
    assert.equal(new Set(exam.questions.map(q => q.chapter)).size, 9);
    for (const q of exam.questions) {
      assert.ok(!ids.has(q.id)); ids.add(q.id);
      assert.ok(!prompts.has(q.prompt)); prompts.add(q.prompt);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.answer >= 0 && q.answer <= 3);
      assert.ok(q.explanation.length > 65);
      assert.ok(q.standard);
    }
    for (let chapter=1; chapter<=9; chapter++) {
      assert.ok([4,5].includes(exam.questions.filter(q=>q.chapter===chapter).length));
    }
  }
  assert.equal(ids.size, 80); assert.equal(DURATION_MS, 6000000);
});
test('valid persisted state and 100-minute wall-clock deadline', () => {
  const a = createAttempt(exams[0], 1000);
  assert.ok(validAttempt(a, exams[0]));
  assert.equal(remaining(a,1000),6000000);
  assert.equal(remaining(a,61000),5940000);
  assert.equal(remaining(a,7000000),0);
  assert.ok(!validAttempt({...a,order:a.order.map(()=>a.order[0])}, exams[0]));
  assert.ok(!validAttempt({...a,answers:{A01:99}}, exams[0]));
  assert.ok(!validAttempt({...a,version:0}, exams[0]));
  assert.ok(!validAttempt({...a,current:100}, exams[0]));
  assert.ok(!validAttempt(a,exams[1]));
});
test('all correct, partial, empty, and stable finish', () => {
  const exam=exams[0], a=createAttempt(exam,1000);
  assert.deepEqual(scoreAttempt(a,exam),{correct:0,wrong:0,empty:40,percent:0});
  for(const q of exam.questions) a.answers[q.id]=q.answer;
  assert.equal(scoreAttempt(a,exam).percent,100);
  a.answers.A01=(exam.questions[0].answer+1)%4; delete a.answers.A02;
  assert.deepEqual(scoreAttempt(a,exam),{correct:38,wrong:1,empty:1,percent:95});
  const finished=finishAttempt(a,'timeout',7000000);
  assert.equal(finished.finishedAt,a.deadline);
  assert.equal(finishAttempt(finished,'manual',8000000),finished);
});
test('shuffle retains all items with no duplication', () => {
  const order = shuffled(exams[0].questions.map(q=>q.id),()=>.1);
  assert.equal(new Set(order).size,40);
  assert.deepEqual([...order].sort(),exams[0].questions.map(q=>q.id).sort());
});
