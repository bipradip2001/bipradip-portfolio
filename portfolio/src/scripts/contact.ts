import { gsap } from 'gsap';
import { isTouch, reducedMotion } from './motion/env';

/** POSTs the form the way Netlify Forms expects (urlencoded, to the page it lives on). Never throws. */
export async function submitContact(form: HTMLFormElement): Promise<'ok' | 'error'> {
  try {
    const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
    const res = await fetch(form.getAttribute('action') || '/', { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    return res.ok ? 'ok' : 'error';
  } catch {
    return 'error';
  }
}

export function initContact(): void {
  const form = document.querySelector<HTMLFormElement>('#contact form');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  const status = form.querySelector<HTMLElement>('.form__status')!;
  const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    btn.disabled = true;
    status.className = 'form__status';
    status.textContent = 'Sending…';
    const r = await submitContact(form);
    btn.disabled = false;
    if (r === 'ok') {
      form.reset();
      form.classList.add('is-sent');
      status.classList.add('is-ok');
      status.textContent = "Thanks, I'll reply within a day or two.";
      // the button folds away with the form, so keep keyboard focus on the confirmation
      status.focus();
    } else {
      status.classList.add('is-error');
      const email = document.querySelector<HTMLElement>('.copy-email')?.dataset.email ?? '';
      status.textContent = `Couldn't send right now. Your message is still here. Try again, or email ${email}.`;
    }
  });

  const copy = document.querySelector<HTMLButtonElement>('.copy-email');
  copy?.addEventListener('click', async () => {
    const state = copy.querySelector('.copy-email__state')!;
    try {
      await navigator.clipboard.writeText(copy.dataset.email!);
      state.textContent = 'Copied ✓';
    } catch {
      location.href = `mailto:${copy.dataset.email}`;
    }
    setTimeout(() => { state.textContent = 'Copy email'; }, 2200);
  });

  // Magnetic submit (desktop, motion allowed)
  if (isTouch() || reducedMotion()) return;
  const mx = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
  const my = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    mx((e.clientX - r.left - r.width / 2) * 0.35);
    my((e.clientY - r.top - r.height / 2) * 0.35);
  });
  btn.addEventListener('mouseleave', () => { mx(0); my(0); });
}
