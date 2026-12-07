// início: coordenadas de origem do efeito radial dos botões
const radialButtons = document.querySelectorAll(".button");

radialButtons.forEach((button) => {
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;

    const bounds = button.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;

    button.style.setProperty("--reveal-x", `${x}%`);
    button.style.setProperty("--reveal-y", `${y}%`);
  });

  button.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;

    const bounds = button.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;

    // A cobertura está completa neste ponto; reancorar aqui permite que a revelação se recolha sem abrir falhas.
    button.style.setProperty("--reveal-x", `${x}%`);
    button.style.setProperty("--reveal-y", `${y}%`);
  });
});
// fim: coordenadas de origem do efeito radial dos botões