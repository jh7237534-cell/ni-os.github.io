const zonaJuego = document.getElementById("zonaJuego");

zonaJuego.innerHTML = `
  <h1 class="title1">Rompecabezas Pokémon</h1>
  <p style="text-align:center; font-size:18px;">Elige un personaje para comenzar:</p>
  <div class="selector-rompecabezas">
      <img src="ash.jpg" alt="Ash" class="opcion-rompecabezas" data-img="ash.jpg">
      <img src="goh.jpg" alt="Goh" class="opcion-rompecabezas" data-img="goh.jpg">
      <img src="dawn.jpg" alt="Dawn" class="opcion-rompecabezas" data-img="dawn.jpg">
  </div>
  <div id="contenedor-rompecabezas"></div>
`;

const opciones = document.querySelectorAll(".opcion-rompecabezas");
opciones.forEach(op => {
  op.addEventListener("click", () => iniciarRompecabezas(op.dataset.img));
});

function iniciarRompecabezas(imagen) {
  const contenedor = document.getElementById("contenedor-rompecabezas");
  contenedor.innerHTML = "";
  const piezas = [];

  for (let i = 0; i < 9; i++) {
    const pieza = document.createElement("div");
    pieza.classList.add("pieza");
    pieza.draggable = true;
    pieza.dataset.index = i;
    pieza.style.backgroundImage = `url(${imagen})`;
    const x = (i % 3) * -100;
    const y = Math.floor(i / 3) * -100;
    pieza.style.backgroundPosition = `${x}px ${y}px`;
    piezas.push(pieza);
}
piezas.sort(() => Math.random() - 0.5);
piezas.forEach(p => contenedor.appendChild(p));
let piezaSeleccionada = null;
piezas.forEach(pieza => {
    pieza.addEventListener("dragstart", () => piezaSeleccionada = pieza);
    pieza.addEventListener("dragover", e => e.preventDefault());
    pieza.addEventListener("drop", () => {
    if (pieza === piezaSeleccionada) return;
    const temp = document.createElement("div");
    pieza.before(temp);
    piezaSeleccionada.before(pieza);
    temp.replaceWith(piezaSeleccionada);
    verificarVictoria();
});
});

function verificarVictoria() {
    const actuales = Array.from(contenedor.children);
    const correcto = actuales.every((p, i) => Number(p.dataset.index) === i);
    if (correcto) {
    setTimeout(() => {
        const mensaje = document.createElement("div");
        mensaje.textContent = "¡Lo lograste! Rompecabezas completo 🎉";
        mensaje.classList.add("mensaje-exito");
        document.body.appendChild(mensaje);
        setTimeout(() => mensaje.remove(), 2500);
    }, 300);
}
}
}
