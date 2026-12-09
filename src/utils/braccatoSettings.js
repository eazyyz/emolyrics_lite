export const BRACCATO_SETTINGS = {
  renderer: 'native',
  braccatoLineReveal: true,
  braccatoLineWordDelay: 50,
  braccatoFadeInDuration: 330,
  braccatoWordWobble: true,
  braccatoLetterWave: true,
}

const number = (value, fallback, min, max) =>
  Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback

export const getBraccatoLineWordDelay = (config = {}) =>
  config.braccatoLineReveal === false ? 0 : number(config.braccatoLineWordDelay, 50, 20, 150)

/** Preserve the library defaults until a user adjusts an effect. */
export function buildBraccatoTheme(config = {}) {
  const delay = getBraccatoLineWordDelay(config)
  const fadeIn = number(config.braccatoFadeInDuration, 330, 100, 600)
  const wobble = config.braccatoWordWobble !== false
  const wave = config.braccatoLetterWave !== false
  const alignment = config.alignment === 'center' ? 'center' : 'left'
  const scale = number(config.activeScale, 1.04, 1, 1.1)
  const glow = {
    none: 'transparent', white: 'rgba(255, 255, 255, 0.8)',
    gold: 'rgba(255, 212, 43, 0.8)', neon: 'var(--accent-color, #6d30ff)',
  }[config.activeGlow] || 'transparent'
  return `
${delay !== 50 ? `/* blyrics-line-synced-animation-delay = ${delay}; */` : ''}
${!wave ? '/* blyrics-letter-wave = false; */' : ''}
.braccato-view .blyrics-container {
  --blyrics-target-scroll-pos-ratio: ${config.scrollPosition === 'center' ? 0.5 : 0.4};
  --blyrics-lyric-inactive-color: rgba(255, 255, 255, ${number(config.opacityInactive, 30, 15, 70) / 100});
  --blyrics-glow-color: ${glow};
  --blyrics-scale: 1;
  --blyrics-active-scale: ${scale};
  --blyrics-line-enter-transform-from: scale(1) translateY(0);
  --blyrics-line-enter-transform-to: scale(${scale}) translateY(${config.floatingLift ? '-2px' : '0'});
  --blyrics-line-exit-transform-from: scale(${scale}) translateY(${config.floatingLift ? '-2px' : '0'});
  --blyrics-line-exit-transform-to: scale(1) translateY(0);
  --blyrics-scale-transition-duration: 350ms;
  --blyrics-line-enter-easing: cubic-bezier(0.22, 1, 0.36, 1);
  --blyrics-line-exit-easing: ease-out;
  ${config.wholeWordHighlight ? '--blyrics-animate-highlight-swipe: 0;' : ''}
  --blyrics-animate-highlight-glow: ${config.activeGlow === 'none' ? 0 : 1};
  /* Braccato shares this switch between word motion and letter waves. */
  --blyrics-animate-word-wobble: ${wobble || wave ? 1 : 0};
  ${!wobble ? `--blyrics-word-wobble-transform-from: none;
  --blyrics-word-wobble-transform-peak: none;
  --blyrics-word-wobble-transform-settle: none;
  --blyrics-word-wobble-transform-to: none;` : ''}
  ${fadeIn !== 330 ? `--blyrics-lyric-highlight-fade-in-duration: ${fadeIn}ms;` : ''}
  --emolyrics-inactive-blur: ${config.blurInactive ? number(config.blurInactiveAmount, 2, 0, 6) : 0}px;
  --emolyrics-line-duration: 350ms;
  text-align: ${alignment};
}
.braccato-view .blyrics--line { transform-origin: ${alignment} center; }
.braccato-view .emolyrics-has-adlibs { margin-inline: ${alignment === 'center' ? 'auto' : '0'}; }
@media (prefers-reduced-motion: reduce) {
  .braccato-view .blyrics-container {
    --blyrics-animate-line-scale: 0;
    --blyrics-animate-word-wobble: 0;
    --blyrics-animate-instrumental: 0;
    --blyrics-active-scale: 1;
  }
}`
}

export const DEFAULT_BRACCATO_CONFIG = {
  ...BRACCATO_SETTINGS,
  renderer: 'braccato',
  alignment: 'left',
  blurInactive: true,
  blurInactiveAmount: 2,
  opacityInactive: 30,
  activeGlow: 'white',
  activeScale: 1.04,
  floatingLift: false,
  wordAnimation: 'braccato',
  vignette: false,
  scrollPosition: 'above',
  wholeWordHighlight: false,
}
