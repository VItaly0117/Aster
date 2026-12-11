// Вибір теми до першого малювання: збережений вибір користувача або системна тема.
// Вбудовується в <head> звичайним <script> (див. app/layout.tsx): next/script з beforeInteractive
// у App Router виконується лише після завантаження рантайму Next, і темна тема встигала блимнути світлою.
export const THEME_STORAGE_KEY = "aster-theme";

export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var d=s?s==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})();`;
