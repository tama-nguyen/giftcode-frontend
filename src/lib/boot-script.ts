export const THEME_KEY = 'theme';
export const CONSENT_KEY = 'consent';
/** A choice is asked again after a year, or when what we ask for changes (bump the version). */
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_MS = 365 * 86_400_000;

/**
 * Runs in <head> before first paint: sets the theme class and the stored cookie choice on <html>.
 * Doing it here means no flash of the wrong theme, and ad boxes are laid out (or left out) from the first frame.
 */
const boot = (darkUnlessChosen: boolean) => `(function(){var d=document.documentElement;try{var t=localStorage.getItem('${THEME_KEY}');if(t==='dark'||(t!=='light'&&(${darkUnlessChosen}||matchMedia('(prefers-color-scheme: dark)').matches)))d.classList.add('dark');var c=JSON.parse(localStorage.getItem('${CONSENT_KEY}')||'null');if(c&&c.v===${CONSENT_VERSION}&&Date.now()-c.at<${CONSENT_MAX_AGE_MS}&&(c.choice==='granted'||c.choice==='denied'))d.dataset.consent=c.choice}catch(e){}})()`;

/** Admin follows the OS setting. */
export const bootScript = boot(false);
/** The public site starts dark, as game sites do (docs/FRONTEND.md 2b.1); a reader's own choice wins. */
export const publicBootScript = boot(true);
