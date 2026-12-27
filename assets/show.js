(() => {
  const panel = document.querySelector(".quick");
  if (!panel) return;
  const choices = Array.from(panel.querySelectorAll(".quick-grid button"));
  const feedback = panel.querySelector("[role=status]");
  const again = panel.querySelector(".retry");
  const key = Number(panel.dataset.key);
  const initial = feedback.textContent;
  choices.forEach((btn, i) => {
    btn.onclick = () => {
      if (btn.getAttribute("aria-disabled") === "true") return;
      const correct = i === key;
      choices.forEach((opt, index) => {
        opt.setAttribute("aria-disabled", "true");
        opt.classList.toggle("right", index === key);
        opt.classList.toggle("wrong", index === i && !correct);
      });
      feedback.textContent =
        (correct ? "Acertou! " : "A resposta é " + choices[key].lastChild.textContent.trim() + ". ") +
        panel.dataset.why;
      again.hidden = false;
    };
  });
  again.onclick = () => {
    choices.forEach((btn) => {
      btn.removeAttribute("aria-disabled");
      btn.classList.remove("right", "wrong");
    });
    feedback.textContent = initial;
    again.hidden = true;
    choices[0].focus();
  };
  panel.hidden = false;
})();
