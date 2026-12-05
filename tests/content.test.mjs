import test from 'node:test';
import assert from 'node:assert/strict';
import { exams, DURATION_MS, EXAM_VERSION } from '../src/data/questions.mjs';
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
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3);
      assert.ok(['aplikasi', 'analisis', 'perhitungan', 'opini'].includes(q.competency), q.id);
      assert.ok(q.explanation.length > 65);
      assert.ok(q.standard);
    }
    for (let chapter=1; chapter<=9; chapter++) {
      assert.ok([4,5].includes(exam.questions.filter(q=>q.chapter===chapter).length));
    }
  }
  assert.equal(ids.size, 80); assert.equal(DURATION_MS, 6000000);
});
test('case blueprint covers application, analysis, calculations, and reporting in each packet', () => {
  for (const exam of exams) {
    const count = competency => exam.questions.filter(q => q.competency === competency).length;
    assert.deepEqual(['aplikasi', 'analisis', 'perhitungan', 'opini'].map(count), [7,14,14,5]);
    for (let key = 0; key < 4; key++) {
      assert.ok(exam.questions.filter(q => q.answer === key).length >= 8, `${exam.id}: key ${key}`);
    }
  }
});
test('numeric answer keys agree with independently recalculated case fixtures', () => {
  const items = new Map(exams.flatMap(exam => exam.questions.map(q => [q.id, q])));
  const million = value => `Rp${value.toLocaleString('id-ID')} juta`;
  const fixtures = [
    ['A05', `${(0.05 / (0.8 * 0.5) * 100).toLocaleString('id-ID')}%`],
    ['A08', `${million(6600 - 12000 * .5)} di atas ekspektasi; selidiki transaksi atau pengakuan yang tidak didukung pengiriman`],
    ['A12', `Debit Penjualan ${million(180)}; Kredit Piutang ${million(180)}; Debit Persediaan ${million(110)}; Kredit HPP ${million(110)}`],
    ['A14', million(800 * .01 + 150 * .10 + 50 * .60 - 30)],
    ['A16', million(486 + 54 - 72)],
    ['A19', `Ada selisih kas yang perlu ditindaklanjuti ${million(Number((10 - 2.4 - 6.8).toFixed(1)))}; bon pribadi bukan voucher pengeluaran sah`],
    ['A21', million(900 + 160 - 130)],
    ['A22', `Debit Persediaan ${million(95)}; Kredit Utang usaha ${million(95)}`],
    ['A24', million((600 + 20 + 40 - 60) / 5 * 6 / 12)],
    ['A25', `Debit Beban perbaikan; Kredit Aset tetap ${million(48)}; laba turun ${million(48)}`],
    ['A26', `Debit Kerugian nilai wajar; Kredit Investasi ${million(250 - 100000 * 2200 / 1000000)}`],
    ['A27', `Debit Pendapatan lain-lain ${million(85)}; Debit Akumulasi depresiasi ${million(240)}; Kredit Aset tetap ${million(300)}; Kredit Laba pelepasan ${million(85 - (300 - 240))}`],
    ['A32', `Agregat ${million(80 + 65 + 45)}, melebihi materialitas; minta koreksi dan evaluasi dampak keseluruhan`],
    ['A33', `${million(4000 * .05)} dan ${million(4000 * .05 * .7)}`],
    ['B03', million(12 / 400 * 4000)],
    ['B06', `Rp${25 - 20 * 1.1} miliar di atas ekspektasi`],
    ['B09', `Turun ${million(300 - 210)}`],
    ['B10', `Debit Retur penjualan ${million(180 - 150)}; Kredit Piutang ${million(180 - 150)}`],
    ['B11', million((500 - 100) * .75 - 150)],
    ['B13', million(738 + 12 - 2 - 8 - (75 - 45))],
    ['B18', million(1200 - 150 + 90 + 60)],
    ['B19', `Debit Beban penurunan persediaan; Kredit Persediaan ${million(2000 * (150000 - (145000 - 10000 - 5000)) / 1000000)}`],
    ['B23', `Debit Akumulasi depresiasi; Kredit Beban depresiasi ${million(60 - 480 / 8 * 4 / 12)}`],
    ['B24', `Debit Rugi pelepasan; Kredit Aset tetap ${million(200 - 150 - 40)}`],
    ['B26', million(900 - Math.max(720, 680))],
    ['B30', `Rp${(1200 - 90 - 60 - 50) / 1000} miliar`],
    ['B32', `Revisi materialitas menjadi ${million(2400 * .05)} dan evaluasi kembali bukti serta salah saji Rp150 juta yang melebihi ambang itu`],
    ['B35', `Defisit ${million(-(200 + 1400 - 1100 - 900))}; uji kelayakan pendanaan serta asumsi dan evaluasi implikasi going concern`],
  ];
  assert.deepEqual(fixtures.map(([id]) => id).sort(),
    [...items.values()].filter(q => q.competency === 'perhitungan').map(q => q.id).sort());
  for (const [id, expected] of fixtures) {
    const item = items.get(id);
    assert.equal(item.options[item.answer], expected, id);
  }
  assert.equal(480 + 3 - 1 - 14, 486 + 54 - 72);
  assert.equal(725 + 80 - 95, 738 + 12 - 2 - 8 - 30);
});
test('valid persisted state and 100-minute wall-clock deadline', () => {
  const a = createAttempt(exams[0], 1000);
  assert.ok(validAttempt(a, exams[0]));
  assert.equal(remaining(a,1000),6000000);
  assert.equal(remaining(a,61000),5940000);
  assert.equal(remaining(a,7000000),0);
  assert.ok(!validAttempt({...a,order:a.order.map(()=>a.order[0])}, exams[0]));
  assert.ok(!validAttempt({...a,answers:{A01:99}}, exams[0]));
  assert.ok(!validAttempt({...a,version:EXAM_VERSION - 1}, exams[0]));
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
