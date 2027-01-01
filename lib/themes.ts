export const THEMES = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "White" },
  { id: "yahoo", label: "Yahoo Finance-style" },
  { id: "gov", label: "Government website" },
] as const;

export const THEME_KEY = "theme";

// Runs in <head> so a saved theme applies before the first paint. ?theme=gov
// lets a link open in a particular theme.
export const THEME_SCRIPT = `try{var t=new URLSearchParams(location.search).get("theme")||localStorage.getItem("${THEME_KEY}");if(${JSON.stringify(THEMES.map((theme) => theme.id))}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;
