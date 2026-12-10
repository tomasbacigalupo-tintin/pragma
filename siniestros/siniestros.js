const demo = document.getElementById("ejemplo");
const stages = [...demo.querySelectorAll("[data-show]")];
const panels = stages.map((stage) => document.getElementById(stage.dataset.show));
const generate = document.getElementById("generate");
const review = document.getElementById("review");
const feedback = document.getElementById("demo-feedback");

demo.querySelector(".claims-demo-tabs").hidden = false;
stages.forEach((stage) => {
  stage.addEventListener("click", () => {
    stages.forEach((button) => {
      button.setAttribute("aria-pressed", String(button === stage));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== stage.dataset.show;
    });
  });
});

generate.addEventListener("click", () => {
  document.getElementById("draft-intro").hidden = true;
  document.getElementById("draft").hidden = false;
  generate.hidden = true;
  review.hidden = false;
  review.focus();
  feedback.textContent = "Borrador preparado a partir del expediente de ejemplo.";
});

review.addEventListener("click", () => {
  const status = document.getElementById("draft-status");
  status.hidden = false;
  review.hidden = true;
  status.tabIndex = -1;
  status.focus();
  feedback.textContent = "El borrador quedó listo para revisión interna.";
});
