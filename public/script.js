const slider = document.querySelector('[data-tiktok-slider]');

if (slider) {
  const track = slider.querySelector('[data-tiktok-track]');
  const slides = [...track.querySelectorAll('.tiktok-slide')];
  const previousButton = slider.querySelector('[data-tiktok-prev]');
  const nextButton = slider.querySelector('[data-tiktok-next]');
  const currentLabel = slider.querySelector('[data-tiktok-current]');
  const totalLabel = slider.querySelector('[data-tiktok-total]');
  const palettes = [
    ['#3558d4', '#ffffff'],
    ['#f578a5', '#26141c'],
    ['#79d9b7', '#13251f'],
    ['#f4ca47', '#211e18'],
  ];

  slides.forEach((slide, index) => {
    const frame = slide.querySelector('iframe');
    const [background, foreground] = palettes[index % palettes.length];
    const number = String(index + 1).padStart(2, '0');
    const copy = frame.dataset.tiktokUrl.trim() ? 'Dimuat saat terlihat' : 'Slot konten TikTok';
    frame.srcdoc = `<!doctype html><html lang="id"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:${background};color:${foreground};font-family:Arial,sans-serif}.slot{display:grid;gap:18px;width:100%;text-align:center}.number{font-size:clamp(56px,22vw,104px);font-weight:800;line-height:.8;letter-spacing:-.08em}.line{width:48px;height:3px;margin:auto;background:currentColor}.copy{font-size:13px;font-weight:700;line-height:1.45;letter-spacing:.08em;text-transform:uppercase}</style></head><body><div class="slot"><b class="number">${number}</b><i class="line"></i><span class="copy">${copy}</span></div></body></html>`;
  });

  const loadFrame = (frame) => {
    const source = frame.dataset.tiktokUrl.trim();
    if (!source || frame.dataset.loaded === 'true') return;

    frame.dataset.loaded = 'true';
    const slide = frame.closest('.tiktok-slide');
    slide.classList.add('is-loading');
    frame.addEventListener('load', () => {
      slide.classList.remove('is-loading');
      slide.classList.add('is-loaded');
    }, { once: true });
    frame.removeAttribute('srcdoc');
    frame.src = source;
  };

  const getStep = () => {
    const slideWidth = slides[0]?.getBoundingClientRect().width || track.clientWidth;
    const gap = Number.parseFloat(getComputedStyle(track).gap) || 0;
    return slideWidth + gap;
  };

  let sliderActive = false;

  const loadVisibleFrames = () => {
    if (!sliderActive) return;

    const step = getStep();
    const currentIndex = Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    slides.slice(currentIndex, currentIndex + 4).forEach((slide) => {
      loadFrame(slide.querySelector('iframe'));
    });
  };

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      sliderActive = true;
      loadVisibleFrames();
      observer.disconnect();
    }, { rootMargin: '400px 0px', threshold: 0.01 });

    sectionObserver.observe(slider);
  } else {
    sliderActive = true;
    loadVisibleFrames();
  }

  const updateControls = () => {
    const step = getStep();
    const currentIndex = Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    const remaining = track.scrollWidth - track.clientWidth - track.scrollLeft;

    currentLabel.textContent = String(currentIndex + 1).padStart(2, '0');
    previousButton.disabled = track.scrollLeft <= 2;
    nextButton.disabled = remaining <= 2;
  };

  const moveSlider = (direction) => {
    track.scrollBy({ left: getStep() * direction, behavior: 'smooth' });
  };

  previousButton.addEventListener('click', () => moveSlider(-1));
  nextButton.addEventListener('click', () => moveSlider(1));
  track.addEventListener('scroll', () => requestAnimationFrame(() => {
    updateControls();
    loadVisibleFrames();
  }), { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveSlider(event.key === 'ArrowRight' ? 1 : -1);
  });
  window.addEventListener('resize', () => {
    updateControls();
    loadVisibleFrames();
  }, { passive: true });

  totalLabel.textContent = String(slides.length).padStart(2, '0');
  updateControls();
}
