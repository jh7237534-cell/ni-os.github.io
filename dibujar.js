const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 500;

let painting = false;
let eraseMode = false;
let stampMode = false;
let currentStamp = null;

const colorPicker = document.getElementById("colorPicker");
const sizePicker = document.getElementById("sizePicker");
const drawBtn = document.getElementById("drawBtn");
const eraseBtn = document.getElementById("eraseBtn");
const saveBtn = document.getElementById("saveBtn");
const stampSelector = document.getElementById("stamps");

function startPosition(e) {
painting = true;
draw(e);
}

function endPosition() {
painting = false;
ctx.beginPath();
}


function draw(e) {
if (!painting || stampMode) return;

ctx.lineWidth = sizePicker.value;
ctx.lineCap = "round";
ctx.strokeStyle = eraseMode ? "#fff" : colorPicker.value;

ctx.lineTo(e.offsetX, e.offsetY);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(e.offsetX, e.offsetY);
}

canvas.addEventListener("mousedown", startPosition);
canvas.addEventListener("mouseup", endPosition);
canvas.addEventListener("mousemove", draw);



canvas.addEventListener("click", (e) => {
if (!stampMode || !currentStamp) return;
ctx.font = `${sizePicker.value * 2}px Arial`;
ctx.fillText(currentStamp, e.offsetX, e.offsetY);
});




drawBtn.addEventListener("click", () => {
eraseMode = false;
stampMode = false;
});

eraseBtn.addEventListener("click", () => {
eraseMode = true;
stampMode = false;
});

stampSelector.addEventListener("change", () => {
eraseMode = false;
stampMode = true;
currentStamp = stampSelector.value;
});




saveBtn.addEventListener("click", () => {
const link = document.createElement("a");
link.download = "mi_dibujo.png";
link.href = canvas.toDataURL();
link.click();
});
