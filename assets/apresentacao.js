import { openGuide } from "./guia.js";

const info = JSON.parse(document.querySelector("#roteiro").textContent);
const launch = document.querySelector("main .actions a.primary");
const trigger = document.querySelector("#como-jogar");
function show(event) {
  if (event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.altKey) return;
  event?.preventDefault();
  if (document.querySelector("dialog.dc-guide")) return;
  const navigation = event?.currentTarget?.closest("nav");
  openGuide(
    info,
    "/assets/guias/",
    () => {
      if (location.hash === "#como-jogar")
        history.replaceState(null, "", location.pathname + location.search);
      if (!event || navigation || document.activeElement === document.body)
        trigger.focus({ preventScroll: true });
    },
    {
      label: launch.textContent.replace("↗", "").trim() + " ↗",
      run: () => launch.click(),
    },
  );
}
document
  .querySelectorAll('[href="#como-jogar"]')
  .forEach((link) => link.addEventListener("click", show));
if (location.hash === "#como-jogar") show();
window.addEventListener("hashchange", () => {
  if (location.hash === "#como-jogar") show();
});
