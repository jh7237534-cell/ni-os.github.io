const niveles = {
    facil: ["SOL", "LUNA", "MARTE", "ESTRELLA"],
    media: ["SOL", "LUNA", "MARTE", "ESTRELLA", "PLANETA", "TIERRA", "GALAXIA"],
    dificil: ["SOL", "LUNA", "MARTE", "ESTRELLA", "PLANETA", "TIERRA", "GALAXIA", "ASTEROIDE", "COMETA", "SATURNO"]
};

const tabla = document.getElementById("sopa");
const selectNivel = document.getElementById("nivel");
const felicitacion = document.getElementById("felicitacion");
const listaPalabras = document.getElementById("lista-palabras");
const cerrarBtn = document.getElementById("cerrar-felicitacion");

let palabras = [];
let seleccion = [];
let encontradas = [];
let direccion = null;
let celdas;
let colorIndex = 0;

selectNivel.addEventListener("change", generarSopa);
window.addEventListener("load", generarSopa);

function generarSopa() {
    const nivel = selectNivel.value;
    palabras = niveles[nivel].slice();
    palabras.sort((a,b) => b.length - a.length);

    let tamaño = nivel === "facil" ? 8 : nivel === "media" ? 10 : 12;

    listaPalabras.innerHTML = "";
    palabras.forEach((p, idx) => {
        const li = document.createElement("li");
        li.textContent = p;
        li.classList.add(`color${((idx + 1) % 10) || 10}`);
        listaPalabras.appendChild(li);
    });

    const matriz = Array.from({ length: tamaño }, () => Array(tamaño).fill(""));

    for (let palabra of palabras) {
        colocarPalabraInteligente(matriz, palabra);
    }

    const letras = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
    for (let i = 0; i < tamaño; i++) {
        for (let j = 0; j < tamaño; j++) {
            if (matriz[i][j] === "") {
                matriz[i][j] = letras[Math.floor(Math.random() * letras.length)];
            }
        }
    }

    tabla.innerHTML = "";
    felicitacion.setAttribute("aria-hidden", "true");
    seleccion = [];
    encontradas = [];
    colorIndex = 0;

    for (let i = 0; i < tamaño; i++) {
        const fila = document.createElement("tr");
        for (let j = 0; j < tamaño; j++) {
            const celda = document.createElement("td");
            celda.textContent = matriz[i][j];
            fila.appendChild(celda);
        }
        tabla.appendChild(fila);
    }

    celdas = tabla.getElementsByTagName("td");
    for (let celda of celdas) {
        celda.addEventListener("click", () => manejarSeleccion(celda));
    }
}

function colocarPalabraInteligente(matriz, palabra) {
    const tamaño = matriz.length;
    const direcciones = [
        { f: 0, c: 1 }, { f: 1, c: 0 }, { f: 1, c: 1 }, { f: -1, c: 1 }
    ];
    let colocada = false, intentos = 0;

    while (!colocada && intentos < 5000) {
        intentos++;
        const dir = direcciones[Math.floor(Math.random() * direcciones.length)];
        const fila = Math.floor(Math.random() * tamaño);
        const col = Math.floor(Math.random() * tamaño);
        if (puedeColocar(matriz, palabra, fila, col, dir)) {
            for (let k = 0; k < palabra.length; k++) {
                matriz[fila + dir.f * k][col + dir.c * k] = palabra[k];
            }
            colocada = true;
        }
    }

    if (!colocada) {
        for (let i = 0; i < tamaño; i++) {
            for (let j = 0; j < tamaño; j++) {
                for (let dir of direcciones) {
                    if (puedeColocar(matriz, palabra, i, j, dir)) {
                        for (let k = 0; k < palabra.length; k++) {
                            matriz[i + dir.f * k][j + dir.c * k] = palabra[k];
                        }
                        return;
                    }
                }
            }
        }
    }
}

function puedeColocar(matriz, palabra, fila, col, dir) {
    const tamaño = matriz.length;
    for (let k = 0; k < palabra.length; k++) {
        const nf = fila + dir.f * k;
        const nc = col + dir.c * k;
        if (nf < 0 || nc < 0 || nf >= tamaño || nc >= tamaño) return false;
        if (matriz[nf][nc] !== "") return false;
    }
    return true;
}

function manejarSeleccion(celda) {
    if (celda.classList.contains("correcto")) return;
    if (seleccion.length && celda === seleccion[seleccion.length - 1]) {
        celda.classList.remove("seleccionado");
        seleccion.pop();
        if (seleccion.length < 2) direccion = null;
        return;
    }
    if (celda.classList.contains("seleccionado")) return;

    if (seleccion.length === 0) {
        celda.classList.add("seleccionado");
        seleccion.push(celda);
        direccion = null;
        return;
    }

    const ultima = seleccion[seleccion.length - 1];
    const filaDiff = celda.parentElement.rowIndex - ultima.parentElement.rowIndex;
    const colDiff = celda.cellIndex - ultima.cellIndex;

    if (Math.abs(filaDiff) > 1 || Math.abs(colDiff) > 1) return;

    if (!direccion) {
        direccion = { fila: filaDiff, col: colDiff };
    } else {
        const inicial = seleccion[0];
        const filaEsperada = inicial.parentElement.rowIndex + direccion.fila * seleccion.length;
        const colEsperada = inicial.cellIndex + direccion.col * seleccion.length;
        if (filaEsperada !== celda.parentElement.rowIndex || colEsperada !== celda.cellIndex) return;
    }

    celda.classList.add("seleccionado");
    seleccion.push(celda);
    verificarSeleccion();
}

function verificarSeleccion() {
    const letras = seleccion.map(c => c.textContent).join("");
    const invertidas = [...letras].reverse().join("");
    for (let palabra of palabras) {
        if ((letras === palabra || invertidas === palabra) && !encontradas.includes(palabra)) {
            colorIndex++;
            const colorClass = `color${(colorIndex % 10) || 10}`;
            seleccion.forEach(c => {
                c.classList.remove("seleccionado");
                c.classList.add("correcto", colorClass);
            });
            const li = Array.from(listaPalabras.children).find(x => x.textContent.trim() === palabra);
            if (li) {
                li.classList.add("encontrada");
                for (let i = 1; i <= 10; i++) li.classList.remove(`color${i}`);
                li.classList.add(colorClass);
            }
            encontradas.push(palabra);
            seleccion = [];
            direccion = null;
            if (encontradas.length === palabras.length) mostrarFelicitacion();
            return;
        }
    }
}

function mostrarFelicitacion() {
    felicitacion.setAttribute("aria-hidden", "false");
}

cerrarBtn.addEventListener("click", () => {
    felicitacion.setAttribute("aria-hidden", "true");
});

document.addEventListener("click", e => {
    const dentro = e.target.closest("#sopa") || e.target.closest("#felicitacion");
    if (!dentro) {
        seleccion.forEach(c => c.classList.remove("seleccionado"));
        seleccion = [];
        direccion = null;
    }
});
