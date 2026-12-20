'use client';

import { useEffect } from 'react';

// Native fragments can resolve before fonts or the home route finish mounting.
// Correct only a missed landing. Don't steal scroll or keyboard focus from a visitor.
function settleApplicationLink() {
  let frame = 0;
  let cancelled = false;
  const abort = new AbortController();
  const stop = () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    abort.abort();
  };
  function align() {
    if (cancelled || location.hash !== '#application') return;
    const panel = document.getElementById('application');
    if (!panel) return;
    const box = panel.getBoundingClientRect();
    if (box.top >= 0 && box.bottom <= innerHeight) return;
    panel.scrollIntoView({
      block: box.height < innerHeight ? 'center' : 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  function schedule() {
    if (cancelled) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(align);
  }
  for (const event of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'popstate']) {
    window.addEventListener(event, stop, { passive: true, signal: abort.signal });
  }
  schedule();
  document.fonts.ready.then(schedule);
  if (document.readyState !== 'complete') {
    window.addEventListener('load', schedule, { once: true, signal: abort.signal });
  }
  return stop;
}

// Smooth section links and distinct wheel steps. Keep precision gestures,
// keyboard scrolling, zoom and form controls native.
function easePageScroll() {
  let frame = 0;
  let linkFrame = 0;
  let target = 0;
  let previous = 0;
  let position = 0;

  function stop() {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(linkFrame);
    frame = linkFrame = 0;
  }

  function followLink(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('.studio-header a[href^="#"], .landing a[href^="#"]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;

    event.preventDefault();
    stop();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    // Move keyboard focus to the destination without triggering a second scroll.
    const temporary = !section.hasAttribute('tabindex');
    if (temporary) section.tabIndex = -1;
    section.focus({ preventScroll: true });
    if (temporary) section.removeAttribute('tabindex');

    const start = window.scrollY;
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const rect = section.getBoundingClientRect();
    const offset = section.id === 'application' ? Math.max(padding, (innerHeight - rect.height) / 2) : padding;
    const end = Math.max(0, Math.min(max, start + rect.top - offset));
    const distance = end - start;
    const duration = Math.min(850, 300 + Math.sqrt(Math.abs(distance)) * 7);
    const began = performance.now();
    function glide(now: number) {
      const t = Math.max(0, Math.min(1, (now - began) / duration));
      const eased = t * t * (3 - 2 * t);
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      linkFrame = t < 1 ? requestAnimationFrame(glide) : 0;
    }
    linkFrame = requestAnimationFrame(glide);
  }

  function advance(now: number) {
    // Yield immediately if the browser has scrolled for another reason.
    if (Math.abs(window.scrollY - position) > 1.5) return stop();
    const elapsed = Math.min(48, Math.max(1, now - previous));
    previous = now;
    position += (target - position) * (1 - Math.exp(-elapsed / 69));
    if (Math.abs(target - position) < .65) position = target;
    window.scrollTo({ top: position, behavior: 'instant' });
    frame = position !== target ? requestAnimationFrame(advance) : 0;
  }

  function wheel(event: WheelEvent) {
    if (linkFrame) stop();
    const { deltaMode, deltaY, deltaX, ctrlKey, metaKey, shiftKey, altKey } = event;
    const discrete = deltaMode === WheelEvent.DOM_DELTA_LINE ||
      (deltaMode === WheelEvent.DOM_DELTA_PIXEL && deltaY !== 0 && (deltaY % 100 === 0 || deltaY % 120 === 0));
    if (!discrete || !event.cancelable || event.defaultPrevented || deltaX || ctrlKey || shiftKey || metaKey || altKey ||
        (event.target instanceof Element && event.target.closest('input, textarea, select, dialog, [contenteditable], [role=dialog]'))) {
      stop();
      return;
    }
    const y = window.scrollY;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if ((y <= 0 && deltaY < 0) || (y >= max && deltaY > 0)) return stop();
    event.preventDefault();
    if (!frame || (target - y) * deltaY < 0) {
      position = target = y;
      previous = performance.now();
    }
    const step = deltaMode === WheelEvent.DOM_DELTA_LINE ? deltaY * 32 : deltaY;
    target = Math.min(max, Math.max(0, target + step));
    if (!frame) frame = requestAnimationFrame(advance);
  }

  document.addEventListener('click', followLink);
  window.addEventListener('popstate', stop);
  window.addEventListener('wheel', wheel, { passive: false });
  window.addEventListener('pointerdown', stop);
  window.addEventListener('keydown', stop);
  return () => {
    stop();
    document.removeEventListener('click', followLink);
    window.removeEventListener('popstate', stop);
    window.removeEventListener('wheel', wheel);
    window.removeEventListener('pointerdown', stop);
    window.removeEventListener('keydown', stop);
  };
}

function animateDesk(cover: HTMLElement) {
  const desk = cover.querySelector<HTMLElement>('.desk')!;
  let frame = 0;
  let pressed: HTMLElement | undefined;
  let timer = 0;

  function release() {
    window.clearTimeout(timer);
    pressed?.removeAttribute('data-pressed');
    pressed = undefined;
  }

  // A tap gets the full hover transition, then settles even on sticky-hover browsers.
  function contact(event: PointerEvent) {
    const prop = event.target instanceof Element && event.target.closest<HTMLElement>('.prop');
    if (!prop) return;
    prop.toggleAttribute('data-touch', event.pointerType === 'touch');
    if (event.type !== 'pointerdown' || event.pointerType !== 'touch') return;
    release();
    pressed = prop;
    pressed.setAttribute('data-pressed', '');
    timer = window.setTimeout(release, 760);
  }

  function move(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const box = cover.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      desk.style.setProperty('--drift-x', (x * Math.min(28, box.width * .024)).toFixed(2) + 'px');
      desk.style.setProperty('--drift-y', (y * Math.min(22, box.height * .035)).toFixed(2) + 'px');
    });
  }
  function reset() {
    cancelAnimationFrame(frame);
    desk.style.removeProperty('--drift-x');
    desk.style.removeProperty('--drift-y');
  }
  cover.addEventListener('pointermove', move);
  cover.addEventListener('pointerleave', reset);
  desk.addEventListener('pointerover', contact);
  desk.addEventListener('pointerdown', contact);
  desk.addEventListener('pointercancel', release);
  return () => {
    reset();
    release();
    cover.removeEventListener('pointermove', move);
    cover.removeEventListener('pointerleave', reset);
    desk.removeEventListener('pointerover', contact);
    desk.removeEventListener('pointerdown', contact);
    desk.removeEventListener('pointercancel', release);
  };
}

export function LandingMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('main.landing');
    if (!page) return;
    const stopLanding = location.hash === '#application' ? settleApplicationLink() : undefined;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let dispose: (() => void) | undefined;
    function sync() {
      dispose?.();
      if (!motion.matches || !page) return;
      const stopScroll = easePageScroll();
      const stopDesk = animateDesk(page.querySelector<HTMLElement>('.cover')!);
      const observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add('in-view');
          observer.unobserve(target);
        }
      }, { rootMargin: '0px 0px -3%' });
      page.querySelectorAll('.section-intro, .loss article, .steps li, .apply header, .faq h2, .bridge p')
        .forEach(element => observer.observe(element));
      dispose = () => {
        stopScroll();
        stopDesk();
        observer.disconnect();
      };
    }
    sync();
    motion.addEventListener('change', sync);
    return () => {
      stopLanding?.();
      motion.removeEventListener('change', sync);
      dispose?.();
    };
  }, []);
  return null;
}
