import { load, save, clearOwnData } from './storage';
import { chapters, chapterHref } from '../data/site';
import { EXAM_VERSION } from '../data/questions.mjs';
export function initProgress() {
  const getDone = () => {
    const raw = load<unknown>('chapters', []);
    return Array.isArray(raw) ? raw.filter(id => Number.isInteger(id) && id >= 1 && id <= 9) as number[] : [];
  };
  const update = () => {
    const done = new Set(getDone());
    document.querySelectorAll<HTMLElement>('[data-done]').forEach(el => el.hidden = !done.has(Number(el.dataset.done)));
    const count = document.querySelector('#study-count');
    if (count) count.textContent = `${done.size} dari 9 bab ditandai selesai`;
    const bar = document.querySelector<HTMLElement>('#study-bar');
    if (bar) bar.style.scale = `${done.size / 9} 1`;
    const resume = document.querySelector<HTMLAnchorElement>('#continue-study');
    const next = chapters.find(c => !done.has(c.id));
    if (resume && done.size > 0) {
      resume.href = next ? chapterHref(next) : `${import.meta.env.BASE_URL}#ujian`;
      resume.innerHTML = next ? `Lanjut bab ${next.id} <span aria-hidden="true">↗</span>` : 'Semua bab selesai, coba ujian <span aria-hidden="true">↗</span>';
    }
    const button = document.querySelector<HTMLButtonElement>('#complete-chapter');
    if (button) {
      const completed = done.has(Number(button.dataset.id));
      button.setAttribute('aria-pressed', String(completed));
      button.querySelector('span')!.textContent = completed ? 'Sudah selesai · batalkan' : 'Tandai selesai';
    }
    document.querySelectorAll<HTMLElement>('[data-exam-status]').forEach(el => {
      const attempt = load<any>(`exam-${el.dataset.examStatus}`, null);
      if (attempt?.version !== EXAM_VERSION) el.textContent = 'Siap dikerjakan';
      else if (attempt?.finishedAt) el.textContent = 'Sudah dikerjakan · lihat hasil';
      else if (attempt?.deadline) el.textContent = 'Ada percobaan aktif · lanjutkan';
    });
  };
  update();
  document.querySelector('#complete-chapter')?.addEventListener('click', () => {
    const id = Number(document.querySelector<HTMLButtonElement>('#complete-chapter')!.dataset.id);
    const done = new Set(getDone());
    done.has(id) ? done.delete(id) : done.add(id);
    const ok = save('chapters', [...done]);
    update();
    document.querySelector('#progress-message')!.textContent = ok ? 'Penanda belajar diperbarui di perangkat ini.' : 'Browser tidak mengizinkan penyimpanan progres.';
  });
  document.querySelector('#print-chapter')?.addEventListener('click', () => print());
  document.querySelector('#clear-data')?.addEventListener('click', () => {
    if (confirm('Hapus seluruh penanda bab, percobaan ujian, dan hasil di browser ini? Tindakan ini tidak dapat dibatalkan.')) {
      document.querySelector('#clear-message')!.textContent = clearOwnData() ? 'Data belajar di browser ini sudah dihapus.' : 'Data tidak dapat dihapus. Periksa pengaturan browser.';
    }
  });
  addEventListener('pageshow', update);
}
