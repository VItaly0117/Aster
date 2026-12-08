// Вибір теми до першого малювання: збережений вибір користувача або системна тема.
(function () {
  try {
    var saved = localStorage.getItem("aster-theme");
    var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
