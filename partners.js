/* Partners strip: drifts on its own, can be dragged with the mouse or swiped, and pauses under the pointer. */
(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  [].forEach.call(document.querySelectorAll('.partners-viewport'), function (view) {
    var track = view.querySelector('.partners-track');
    if (!track) return;
    view.classList.add('is-js');

    var pos = 0;
    var hover = false;
    var focus = false;
    var startX = null;
    var startPos = 0;
    var dragged = false;
    var last = null;

    /* the second half of the strip repeats the first, so wrapping is invisible */
    function wrap(x) {
      var half = track.scrollWidth / 2;
      return half ? ((x % half) + half) % half : 0;
    }
    function move(x) { pos = wrap(x); view.scrollLeft = pos; }

    view.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    view.addEventListener('pointerleave', function () { hover = false; });
    view.addEventListener('focusin', function (e) { focus = e.target.matches(':focus-visible'); });
    view.addEventListener('focusout', function () { focus = false; });
    view.addEventListener('dragstart', function (e) { e.preventDefault(); });

    view.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return; /* touch swipes natively */
      startX = e.clientX;
      startPos = pos;
      dragged = false;
    });
    view.addEventListener('pointermove', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      if (!dragged) {
        if (Math.abs(dx) < 6) return;
        dragged = true;
        view.setPointerCapture(e.pointerId);
        view.classList.add('is-dragging');
      }
      move(startPos - dx);
    });
    function release() { startX = null; view.classList.remove('is-dragging'); }
    view.addEventListener('pointerup', release);
    view.addEventListener('pointercancel', release);

    /* a drag must not open the partner's website */
    view.addEventListener('click', function (e) {
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
    }, true);

    /* after a swipe, let the momentum scroll finish before drifting again */
    var touching = false;
    var resumeAt = 0;
    function lift() { touching = false; resumeAt = window.performance.now() + 1500; }
    view.addEventListener('touchstart', function () { touching = true; }, { passive: true });
    view.addEventListener('touchend', lift, { passive: true });
    view.addEventListener('touchcancel', lift, { passive: true });

    function tick(now) {
      var step = last === null ? 0 : Math.min(now - last, 50);
      last = now;
      if (touching || now < resumeAt) pos = view.scrollLeft; /* the finger is in charge */
      else if (!still && !hover && !focus && startX === null) move(pos + step * 0.04);
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  });
})();
