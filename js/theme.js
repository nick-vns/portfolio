"use strict";

(() => {
  let theme = "dark";

  try {
    const savedTheme = localStorage.getItem("portfolio-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      theme = savedTheme;
    }
  } catch {
    // Continue with the default theme if storage is unavailable.
  }

  document.documentElement.dataset.theme = theme;

  const themeColor = document.querySelector('meta[name="theme-color"]');

  if (themeColor) {
    themeColor.content = theme === "light" ? "#f5f6fa" : "#0b0d10";
  }
})();
