/**
 * Runs before first paint (loaded at the top of <body>) so a previously
 * hidden header panel stays hidden without a flash of content.
 */
try {
  if (localStorage.getItem('smartoai-hide-header') === '1') {
    document.documentElement.classList.add('hide-header')
  }
} catch (e) {
  /* storage unavailable — header simply stays visible */
}
