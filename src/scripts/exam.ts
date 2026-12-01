import { gsap } from 'gsap';
import { exams, DURATION_MS } from '../data/questions.mjs';
import { createAttempt, validAttempt, remaining, scoreAttempt, finishAttempt } from './exam-core.mjs';
import { load, save, PREFIX } from './storage';
import { chapters, chapterHref } from '../data/site';

export function initExam() {
  const root = document.querySelector<HTMLElement>('[data-exam-id]');
  if (!root) return;
  const exam = exams.find(e => e.id === root.dataset.examId)!;
  const key = `exam-${exam.id}`;
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const read = () => { const a = load(key, null); return validAttempt(a, exam) ? a : null; };
  let attempt = read();
  let lastSecond = -1;
  let ticking = false;
  let announcementLevel = 0;
  $<HTMLDetailsElement>('map-details').open = matchMedia('(min-width: 761px)').matches;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const persist = () => {
    attempt.updatedAt = Date.now();
    const ok = save(key, attempt);
    $('exam-storage-warning').hidden = ok;
    return ok;
  };
  function showScreen(screen: 'intro' | 'active' | 'results') {
    $('exam-intro').hidden = screen !== 'intro';
    $('exam-active').hidden = screen !== 'active';
    $('exam-results').hidden = screen !== 'results';
  }
  function stopClock() { gsap.ticker.remove(tick); ticking = false; }
  function startClock() { if (!ticking) { gsap.ticker.add(tick); ticking = true; } tick(); }
  function finish(reason: 'manual' | 'timeout') {
    if (!attempt || attempt.finishedAt !== null) return;
    attempt = finishAttempt(attempt, reason);
    persist(); stopClock();
    const dialog = $('submit-dialog') as HTMLDialogElement;
    if (dialog.open) dialog.close();
    renderResults(true);
  }
  function tick() {
    if (!attempt || attempt.finishedAt !== null) return stopClock();
    const ms = remaining(attempt);
    if (!ms) return finish('timeout');
    const seconds = Math.ceil(ms / 1000);
    if (seconds === lastSecond) return;
    lastSecond = seconds;
    const text = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    $('timer').textContent = text;
    $('compact-time').textContent = text;
    $('timer').classList.toggle('urgent', seconds <= 300);
    $('time-bar').style.scale = `${ms / DURATION_MS} 1`;
    const level = seconds <= 60 ? 3 : seconds <= 300 ? 2 : seconds <= 600 ? 1 : 0;
    if (level > announcementLevel) {
      announcementLevel = level;
      $('timer-announcement').textContent = seconds <= 60 ? 'Sisa waktu satu menit.' : seconds <= 300 ? 'Sisa waktu lima menit.' : 'Sisa waktu sepuluh menit.';
    }
  }
  function syncBeforeAction() {
    const stored = read();
    if (stored && (!attempt || stored.updatedAt > attempt.updatedAt)) attempt = stored;
    if (!attempt || attempt.finishedAt !== null) { if (attempt) renderResults(); return false; }
    if (!remaining(attempt)) { finish('timeout'); return false; }
    return true;
  }
  function renderGrid() {
    const grid = $('question-grid');
    grid.replaceChildren();
    attempt.order.forEach((id: string, index: number) => {
      const answered = Object.hasOwn(attempt.answers, id);
      const flagged = attempt.flags.includes(id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `grid-button${answered ? ' answered' : ''}${flagged ? ' flagged' : ''}${attempt.current === index ? ' current' : ''}`;
      button.textContent = String(index + 1);
      button.setAttribute('aria-label', `Soal ${index + 1}, ${answered ? 'terjawab' : 'belum dijawab'}${flagged ? ', ditandai ragu' : ''}`);
      if (attempt.current === index) button.setAttribute('aria-current', 'step');
      button.addEventListener('click', () => navigate(index));
      grid.append(button);
    });
    $('answered-count').textContent = `${Object.keys(attempt.answers).length}/40`;
  }
  function renderQuestion(focus = false) {
    const question = exam.questions.find(q => q.id === attempt.order[attempt.current])!;
    $('question-position').textContent = `SOAL ${String(attempt.current + 1).padStart(2, '0')} / 40`;
    $('question-chapter').textContent = `Bab ${question.chapter} · ${chapters[question.chapter - 1].title}`;
    $('question-prompt').textContent = question.prompt;
    const options = $('question-options');
    options.replaceChildren();
    question.options.forEach((text: string, index: number) => {
      const label = document.createElement('label');
      label.className = 'option';
      const input = document.createElement('input');
      input.type = 'radio'; input.name = 'answer'; input.value = String(index);
      input.checked = attempt.answers[question.id] === index;
      input.setAttribute('aria-label', `${'ABCD'[index]}. ${text}`);
      const letter = document.createElement('span'); letter.className = 'option-letter'; letter.textContent = 'ABCD'[index]; letter.setAttribute('aria-hidden', 'true');
      const content = document.createElement('span'); content.className = 'option-text'; content.textContent = text;
      label.append(input, letter, content);
      input.addEventListener('change', () => {
        if (!syncBeforeAction()) return;
        attempt.answers[question.id] = index;
        const ok = persist();
        $('save-status').textContent = ok ? 'Jawaban tersimpan di perangkat ini.' : 'Jawaban hanya tersimpan sementara pada halaman ini.';
        renderGrid();
      });
      options.append(label);
    });
    const flagged = attempt.flags.includes(question.id);
    $('flag-question').setAttribute('aria-pressed', String(flagged));
    $('flag-question').innerHTML = `<span aria-hidden="true">⚑</span> ${flagged ? 'Ditandai ragu' : 'Tandai ragu'}`;
    $<HTMLButtonElement>('prev-question').disabled = attempt.current === 0;
    $('next-question').querySelector('span')!.textContent = attempt.current === 39 ? 'Periksa & selesai' : 'Selanjutnya';
    renderGrid();
    if (focus) {
      $('question-prompt').focus({ preventScroll: true });
      $('question-position').scrollIntoView({ block: 'start', behavior: reduced() ? 'instant' : 'smooth' });
      if (!reduced()) gsap.fromTo('#question-form', { y: 7 }, { y: 0, duration: .3, ease: 'power3.out', clearProps: 'transform' });
    }
  }
  function navigate(index: number) {
    if (!syncBeforeAction()) return;
    attempt.current = index; persist(); renderQuestion(true);
  }
  function openSubmit() {
    if (!syncBeforeAction()) return;
    const answered = Object.keys(attempt.answers).length;
    $('submit-summary').textContent = `${answered} soal terjawab, ${40 - answered} masih kosong, dan ${attempt.flags.length} ditandai ragu.`;
    $<HTMLDialogElement>('submit-dialog').showModal();
  }
  function begin() {
    const existing = read();
    if (existing && existing.finishedAt === null) attempt = existing;
    else { attempt = createAttempt(exam); persist(); }
    if (!remaining(attempt)) return finish('timeout');
    showScreen('active'); renderQuestion(true); startClock();
  }
  function renderResults(focus = false) {
    stopClock(); showScreen('results');
    const score = scoreAttempt(attempt, exam);
    const duration = Math.max(0, Math.min(DURATION_MS, attempt.finishedAt - attempt.startedAt));
    const minutes = Math.floor(duration / 60000), seconds = Math.floor(duration % 60000 / 1000);
    const results = $('exam-results');
    const chapterScores = chapters.map(c => {
      const items = exam.questions.filter(q => q.chapter === c.id);
      return { ...c, total: items.length, correct: items.filter(q => attempt.answers[q.id] === q.answer).length };
    });
    results.innerHTML = `
      <div class="result-hero"><div><span class="section-label">${attempt.reason === 'timeout' ? 'Waktu habis · otomatis diselesaikan' : 'Percobaan selesai'}</span><h2 tabindex="-1" id="results-title">Bukan cuma skor.<br />Kenali celahnya.</h2><p>Gunakan hasil ini untuk menentukan bab yang perlu dibaca ulang. Tidak ada predikat lulus resmi pada latihan ini.</p><p class="storage-note">Durasi ${minutes} menit ${seconds} detik · ${new Date(attempt.finishedAt).toLocaleString('id-ID')}</p></div><div class="score-card"><div class="score-number">${Number(score.percent.toFixed(1)).toLocaleString('id-ID')}<small>/100</small></div><div class="score-details">${score.correct} benar<br />${score.wrong} salah<br />${score.empty} kosong<br />Dari 40 soal</div></div></div>
      <div class="result-actions"><button class="btn" id="retry-exam" type="button"><span>Ulangi paket ini</span><span aria-hidden="true">↗</span></button><a class="btn btn-outline" href="${import.meta.env.BASE_URL}ujian/${exam.id === 'a' ? 'b' : 'a'}/"><span>Coba paket ${exam.id === 'a' ? 'B' : 'A'}</span><span aria-hidden="true">↗</span></a><a class="text-link" href="${import.meta.env.BASE_URL}#modul">Kembali belajar <span aria-hidden="true">↗</span></a></div>
      <section class="result-sections"><h2>Peta pemahaman per bab</h2><p class="small muted">Tiap bab berisi 4 atau 5 soal pada paket ini. Klik judul untuk meninjau materinya.</p><ol class="breakdown">${chapterScores.map(c => `<li><span class="small">Bab ${String(c.id).padStart(2,'0')}</span><a href="${chapterHref(c)}">${c.title}</a><strong>${c.correct} / ${c.total} benar</strong></li>`).join('')}</ol></section>
      <section class="result-sections"><h2>Pembahasan soal</h2><div class="review-toolbar"><label>Status<select id="review-filter"><option value="all">Semua soal</option><option value="incorrect">Salah & kosong</option><option value="flagged">Ditandai ragu</option></select></label><label>Bab<select id="review-chapter"><option value="all">Semua bab</option>${chapters.map(c=>`<option value="${c.id}">Bab ${c.id}: ${c.title}</option>`).join('')}</select></label></div><div class="review-toolbar"><p class="small muted" id="review-count"></p><button class="text-link" type="button" id="toggle-reviews">Buka semua pembahasan</button></div><ol class="review-list" id="review-list"></ol></section>`;
    $('retry-exam').addEventListener('click', () => {
      if (confirm('Mulai percobaan baru? Hasil terakhir paket ini akan diganti. Timer 100 menit dimulai saat kamu menyetujui.')) {
        attempt = createAttempt(exam); persist(); lastSecond = -1; announcementLevel = 0;
        showScreen('active'); renderQuestion(true); startClock();
      }
    });
    const escape = (s: string) => s.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
    function renderReview() {
      const filter = $<HTMLSelectElement>('review-filter').value;
      const chapter = $<HTMLSelectElement>('review-chapter').value;
      const selected = attempt.order.map((id: string, index: number) => ({ question: exam.questions.find(q => q.id === id)!, index }))
        .filter(({ question: q }) => (chapter === 'all' || q.chapter === Number(chapter)) && (filter === 'all' || filter === 'incorrect' && attempt.answers[q.id] !== q.answer || filter === 'flagged' && attempt.flags.includes(q.id)));
      $('review-count').textContent = `${selected.length} soal ditampilkan.`;
      $('toggle-reviews').textContent = 'Buka semua pembahasan';
      const firstOpen = selected.find(({question:q}) => attempt.answers[q.id] !== q.answer)?.index ?? selected[0]?.index;
      $('review-list').innerHTML = selected.map(({ question: q, index }) => {
        const picked = attempt.answers[q.id];
        const correct = picked === q.answer;
        return `<li class="review-item${correct ? ' correct' : ''}"><details${index === firstOpen ? ' open' : ''}><summary class="review-summary"><span class="review-tag">SOAL ${index + 1} · BAB ${q.chapter} · ${picked === undefined ? 'KOSONG' : correct ? 'BENAR' : 'SALAH'}${attempt.flags.includes(q.id) ? ' · RAGU' : ''}</span><span class="review-prompt">${escape(q.prompt)}</span></summary><ul class="review-options">${q.options.map((option: string, i: number) => `<li class="${i === q.answer ? 'right-answer' : i === picked ? 'wrong-answer' : ''}">${'ABCD'[i]}. ${escape(option)}${i === q.answer ? ' <strong>✓ Kunci</strong>' : ''}${i === picked ? ' (pilihanmu)' : ''}</li>`).join('')}</ul><p class="review-explanation"><strong>Mengapa demikian?</strong> ${escape(q.explanation)}</p><p class="review-source">Rujukan: ${escape(q.standard)} · <a href="${chapterHref(chapters[q.chapter - 1])}" style="text-decoration:underline">Baca bab ${q.chapter}</a></p></details></li>`;
      }).join('');
    }
    $('review-filter').addEventListener('change', renderReview);
    $('review-chapter').addEventListener('change', renderReview);
    $('toggle-reviews').addEventListener('click', () => {
      const details = [...$('review-list').querySelectorAll<HTMLDetailsElement>('details')];
      const open = details.some(d=>!d.open);
      details.forEach(d=>d.open=open);
      $('toggle-reviews').textContent = open ? 'Tutup semua pembahasan' : 'Buka semua pembahasan';
    });
    renderReview();
    if (focus) { $('results-title').focus(); $('results-title').scrollIntoView({ block:'center' }); }
  }
  $('start-exam').addEventListener('click', begin);
  $('question-form').addEventListener('submit', e => e.preventDefault());
  $('prev-question').addEventListener('click', () => navigate(Math.max(0, attempt.current - 1)));
  $('next-question').addEventListener('click', () => attempt.current === 39 ? openSubmit() : navigate(attempt.current + 1));
  $('flag-question').addEventListener('click', () => {
    if (!syncBeforeAction()) return;
    const id = attempt.order[attempt.current];
    attempt.flags = attempt.flags.includes(id) ? attempt.flags.filter((flag: string) => flag !== id) : [...attempt.flags, id];
    persist(); renderQuestion();
  });
  $('clear-answer').addEventListener('click', () => {
    if (!syncBeforeAction()) return;
    delete attempt.answers[attempt.order[attempt.current]]; persist(); renderQuestion();
    $('save-status').textContent = 'Jawaban soal ini dikosongkan.';
  });
  $('submit-exam').addEventListener('click', openSubmit);
  $('confirm-submit').addEventListener('click', e => { e.preventDefault(); if (syncBeforeAction()) finish('manual'); });
  $('show-question-map').addEventListener('click', () => {
    $<HTMLDetailsElement>('map-details').open = true;
    $('question-grid').scrollIntoView({ block:'center', behavior:reduced() ? 'instant' : 'smooth' });
    $('question-grid').querySelector<HTMLButtonElement>('.current')?.focus({ preventScroll: true });
  });
  addEventListener('beforeunload', e => {
    if (attempt && attempt.finishedAt === null) { e.preventDefault(); e.returnValue = ''; }
  });
  addEventListener('storage', e => {
    if (e.key !== PREFIX + key && e.key !== null) return;
    const stored = read();
    if (!stored) {
      attempt = null; stopClock(); showScreen('intro');
      $('attempt-info').textContent = 'Data percobaan berubah atau dihapus di tab lain. Mulai lagi jika siap.';
    } else {
      attempt = stored;
      if (attempt.finishedAt !== null) renderResults();
      else if (!remaining(attempt)) finish('timeout');
      else { showScreen('active'); renderQuestion(); startClock(); }
    }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  addEventListener('pagehide', stopClock);
  addEventListener('pageshow', e => {
    if (e.persisted) {
      attempt = read();
      if (attempt && attempt.finishedAt !== null) renderResults();
      else if (attempt) { showScreen('active'); renderQuestion(); startClock(); }
      else showScreen('intro');
    }
  });
  if (attempt && attempt.finishedAt !== null) renderResults();
  else if (attempt) { showScreen('active'); renderQuestion(); startClock(); }
  else showScreen('intro');
}
