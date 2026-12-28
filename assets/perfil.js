const chapters = [...document.querySelectorAll(".chapterLinks a")];
if (chapters.length) {
  function follow() {
    const active =
      chapters
        .filter((a) => document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.33)
        .at(-1) ?? chapters[0];
    for (const a of chapters) {
      if (a === active) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  follow();
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", follow);
}
