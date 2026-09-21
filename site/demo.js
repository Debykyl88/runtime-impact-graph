(() => {
  'use strict';

  const graph = document.querySelector('.graph');
  const graphItems = [...document.querySelectorAll('.graph-item')];
  const stepButtons = [...document.querySelectorAll('[data-step]')];
  const playButton = document.querySelector('#play-toggle');
  const replayButton = document.querySelector('#replay');
  const stepNumber = document.querySelector('#step-number');
  const stepKicker = document.querySelector('#step-kicker');
  const stepTitle = document.querySelector('#step-title');
  const stepBody = document.querySelector('#step-body');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (
    !graph ||
    !playButton ||
    !replayButton ||
    !stepNumber ||
    !stepKicker ||
    !stepTitle ||
    !stepBody ||
    stepButtons.length === 0
  ) {
    return;
  }

  let currentStep = 1;
  let playing = !reducedMotion.matches;
  let timer;

  const updatePlayButton = () => {
    playButton.classList.toggle('is-paused', !playing);
    playButton.setAttribute(
      'aria-label',
      playing ? 'Pause walkthrough' : 'Play walkthrough',
    );
    playButton.setAttribute('aria-pressed', String(playing));
    const label = playButton.querySelector('span');
    if (label) label.textContent = playing ? 'Pause' : 'Play';

    if ('pauseAnimations' in graph && 'unpauseAnimations' in graph) {
      if (playing) graph.unpauseAnimations();
      else graph.pauseAnimations();
    }
  };

  const stopTimer = () => {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = undefined;
  };

  const queueNextStep = () => {
    stopTimer();
    if (!playing) return;
    if (currentStep >= stepButtons.length) {
      playing = false;
      updatePlayButton();
      return;
    }
    timer = window.setTimeout(() => {
      showStep(currentStep + 1);
      queueNextStep();
    }, 3600);
  };

  const showStep = (step, options = {}) => {
    const boundedStep = Math.max(1, Math.min(stepButtons.length, step));
    const activeButton = stepButtons[boundedStep - 1];
    if (!activeButton) return;

    currentStep = boundedStep;
    stepNumber.textContent = String(boundedStep).padStart(2, '0');
    stepKicker.textContent = activeButton.dataset.kicker ?? '';
    stepTitle.textContent = activeButton.dataset.title ?? '';
    stepBody.textContent = activeButton.dataset.body ?? '';

    for (const item of graphItems) {
      const revealAt = Number(item.dataset.visibleStep);
      item.classList.toggle('is-visible', revealAt <= boundedStep);
      item.classList.toggle('is-current', revealAt === boundedStep);
      item.setAttribute('aria-hidden', String(revealAt > boundedStep));
    }

    stepButtons.forEach((button, index) => {
      const buttonStep = index + 1;
      if (buttonStep === boundedStep)
        button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.classList.toggle('is-complete', buttonStep < boundedStep);
      button.tabIndex = buttonStep === boundedStep ? 0 : -1;
    });

    if (options.focus === true) activeButton.focus();
  };

  const setPlaying = (nextPlaying) => {
    playing = nextPlaying;
    if (playing && currentStep >= stepButtons.length) showStep(1);
    updatePlayButton();
    queueNextStep();
  };

  stepButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setPlaying(false);
      showStep(Number(button.dataset.step));
    });

    button.addEventListener('keydown', (event) => {
      if (
        ![
          'ArrowDown',
          'ArrowRight',
          'ArrowUp',
          'ArrowLeft',
          'Home',
          'End',
        ].includes(event.key)
      ) {
        return;
      }
      event.preventDefault();
      setPlaying(false);
      let nextStep = currentStep;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight')
        nextStep += 1;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextStep -= 1;
      if (event.key === 'Home') nextStep = 1;
      if (event.key === 'End') nextStep = stepButtons.length;
      showStep(nextStep, { focus: true });
    });
  });

  playButton.addEventListener('click', () => setPlaying(!playing));
  replayButton.addEventListener('click', () => {
    showStep(1);
    setPlaying(true);
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('input, textarea, select, [contenteditable="true"]'))
      return;
    if (target.closest('button, a')) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPlaying(false);
      showStep(currentStep + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPlaying(false);
      showStep(currentStep - 1);
    } else if (event.key === ' ') {
      event.preventDefault();
      setPlaying(!playing);
    } else if (event.key.toLowerCase() === 'r') {
      showStep(1);
      setPlaying(true);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setPlaying(false);
  });

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) setPlaying(false);
  });

  showStep(1);
  updatePlayButton();
  queueNextStep();
})();
