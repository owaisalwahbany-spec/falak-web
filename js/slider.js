// WOWSlider للعرض الرئيسي. إذا تعذر تحميل المكتبة، يبقى التصفح متاحًا.
(function () {
  const slider = $('#wowslider-container1');
  const original = slider.html();
  const delay = 6400;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ready = false;
  const pauseButton = $('#pause');
  const buttons = $('.slider-actions button');
  buttons.prop('disabled', true);
  function label() {
    pauseButton.attr('aria-label', paused ? 'تشغيل العرض' : 'إيقاف العرض');
    pauseButton.find('img').attr('src', 'images/' + (paused ? 'play' : 'pause') + '.svg');
  }
  function fallback() {
    let index = 0,
      timer;
    slider.html(original).addClass('offline').attr('data-engine', 'local');
    const slides = slider.find('li');
    const dots = slider.find('.ws_bullets a');
    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.removeClass('current').eq(index).addClass('current');
      dots.removeClass('ws_selbull').eq(index).addClass('ws_selbull');
      clearTimeout(timer);
      if (!paused) timer = setTimeout(() => show(index + 1), delay);
    }
    $('#next').on('click', () => show(index + 1));
    $('#prev').on('click', () => show(index - 1));
    dots.on('click', function (event) {
      event.preventDefault();
      show(dots.index(this));
    });
    pauseButton.on('click', () => {
      paused = !paused;
      label();
      show(index);
    });
    show(0);
  }
  function start() {
    if (ready) return;
    ready = true;
    label();
    buttons.prop('disabled', false);
    if (!$.fn.wowSlider) {
      fallback();
      return;
    }
    try {
      slider.wowSlider({
        effect: 'fade',
        width: 1480,
        height: 900,
        duration: 600,
        delay,
        autoPlay: !paused,
        stopOnHover: false,
        loop: false,
        bullets: true,
        playPause: true,
        caption: false,
        controls: true,
        responsive: 1,
        gestures: 2,
      });
      slider.attr('data-engine', 'WOWSlider');
      const controls = slider.find('.ws_next,.ws_prev,.ws_playpause');
      controls.attr({ tabindex: '-1', 'aria-hidden': 'true' });
      $('#next').on('click', () => slider.find('.ws_next').trigger('click'));
      $('#prev').on('click', () => slider.find('.ws_prev').trigger('click'));
      pauseButton.on('click', () => {
        paused = !paused;
        if (paused) slider[0].wsStop();
        else slider[0].wsStart();
        label();
      });
    } catch (e) {
      fallback();
    }
  }
  const engine = document.createElement('script');
  engine.src = 'https://wowslider.com/sliders/demo-8/engine1/wowslider.js';
  engine.onload = start;
  engine.onerror = start;
  document.head.appendChild(engine);
  setTimeout(start, 4500);
})();
