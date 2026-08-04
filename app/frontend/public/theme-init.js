(() => {
  const themes = ["light", "dark"];
  const storedTheme = localStorage.getItem("theme");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const theme = themes.includes(storedTheme) ? storedTheme : systemTheme;

  document.documentElement.setAttribute("data-theme", theme);
})();
