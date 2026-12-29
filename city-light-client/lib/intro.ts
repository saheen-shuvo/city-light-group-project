/**
 * Runs before the page is painted and turns the logo intro on for the first
 * page of a visit. Without storage it stays off, so it can never repeat on
 * every page.
 */
export const introBootstrapScript = `(() => {
  const key = "city-light-intro-seen";
  try {
    if (!window.sessionStorage.getItem(key)) {
      window.sessionStorage.setItem(key, "1");
      document.documentElement.dataset.intro = "play";
    }
  } catch {}
})();`;
