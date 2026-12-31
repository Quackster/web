/* The gold bar on the plate. It crawls towards its target over `data-crawl-seconds` — 90 by default —
   so the page reads as a build still under way rather than a wait that already finished. The target
   is the one number the owner sets, in the `data-progress` attribute on .plate. */

(() => {
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NOTCHES = 12;
  const SWEEP_OVERTRAVEL = 40;
  const SWEEP_SPEED = 90;
  // The bar is never drawn empty, as on the loading screen, and it never runs past its target.
  const START = 0.03;
  const CRAWL_SECONDS = 90;

  function wireBar() {
    const plate = document.querySelector('.plate');
    if (!plate) return;
    const well = plate.querySelector('.plate__well');
    const figure = document.querySelector('[data-progress-figure]');
    if (!well) return;

    const target = clamp(parseFloat(plate.dataset.progress) || 0.68, START, 1);
    const seconds = clamp(parseFloat(plate.dataset.crawlSeconds) || CRAWL_SECONDS, 1, 3600);
    let shown = START;
    let crawled = 0;
    let last = 0;
    let announced = -1;

    // Twelve notches are cut across the whole bar rather than across the filled part, and the
    // shimmer runs the bar plus the 40 it travels on past the end at 90 units a second. Both are
    // measured from the well, so they hold whatever width the plate is drawn at.
    function measure() {
      const bar = well.clientWidth;
      const span = bar + SWEEP_OVERTRAVEL;
      well.style.setProperty('--notch-px', bar / NOTCHES + 'px');
      well.style.setProperty('--sweep-span', span + 'px');
      well.style.setProperty('--sweep-dur', (span / SWEEP_SPEED).toFixed(2) + 's');
    }

    // The bar, the figure beside it and the value a screen reader is told, all off one number.
    function write(value) {
      shown = value;
      well.style.setProperty('--progress', value.toFixed(4));
      const percent = Math.round(value * 100);
      if (figure) figure.textContent = percent + '%';
      if (percent !== announced) {
        announced = percent;
        plate.setAttribute('aria-valuenow', String(percent));
      }
    }

    // A steady crawl across the ground left to cover. Time only counts while the page is up, so a
    // backgrounded tab does not spend the crawl.
    function step(now) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      crawled = Math.min(seconds, crawled + dt);
      write(START + (target - START) * (crawled / seconds));
      if (crawled < seconds) {
        requestAnimationFrame(step);
      }
    }

    measure();
    window.addEventListener('resize', measure);
    if (REDUCED.matches || !window.requestAnimationFrame) {
      write(target);
    } else {
      write(shown);
      requestAnimationFrame(step);
    }
  }

  function clamp(value, low, high) {
    const n = isNaN(value) ? low : value;
    return Math.max(low, Math.min(high, n));
  }

  wireBar();
})();
