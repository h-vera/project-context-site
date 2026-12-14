/**
 * Ruth Study Kit — page script
 * Path: /assets/js/ruth-study-kit.js
 * Version: 1.0.0
 *
 * Used by /studies/tanakh/ketuvim/ruth/ruth-study-kit.html only, after
 * page-chassis-v5-10.js. The chassis runs the page (progress bar, tabs,
 * quick-nav, scroll entrances); this file adds the three things that
 * are the study kit's own:
 *
 *   • the journey tracker: a point jumps to its session
 *   • the Ḥesed self-assessment: picking a number fills the dots up to it
 *   • a brief tint when a discovery prompt is tapped
 *
 * Nothing here is stored. A reader's ratings last until the page is
 * reloaded, as they did on the 5.8 page.
 */
(function () {
  'use strict';

  function init() {
    // ---- Journey tracker -------------------------------------------------
    document.querySelectorAll('.journey-point').forEach(function (point) {
      var target = document.getElementById('session' + point.dataset.session);
      if (!target) return;

      var go = function () {
        var top = target.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: top, behavior: 'smooth' });
      };

      point.setAttribute('role', 'link');
      point.setAttribute('tabindex', '0');
      point.addEventListener('click', go);
      point.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
    });

    // ---- Self-assessment dots ---------------------------------------------
    document.querySelectorAll('.rating-dots').forEach(function (group) {
      var dots = Array.prototype.slice.call(group.querySelectorAll('.rating-dot'));

      var select = function (index) {
        dots.forEach(function (dot, i) {
          dot.classList.toggle('selected', i <= index);
          dot.setAttribute('aria-pressed', i === index ? 'true' : 'false');
        });
      };

      dots.forEach(function (dot, index) {
        dot.setAttribute('role', 'button');
        dot.setAttribute('tabindex', '0');
        dot.setAttribute('aria-pressed', 'false');
        dot.setAttribute('aria-label', 'Rate ' + dot.textContent.trim() + ' of 5');
        dot.addEventListener('click', function () { select(index); });
        dot.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select(index);
          }
        });
      });
    });

    // ---- Discovery prompts --------------------------------------------------
    document.querySelectorAll('.discovery-stage').forEach(function (stage) {
      stage.addEventListener('click', function () {
        stage.classList.add('is-tapped');
        window.setTimeout(function () { stage.classList.remove('is-tapped'); }, 300);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();