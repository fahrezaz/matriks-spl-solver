import { createMatrix, calculateSPL, resetSolver } from "./ui.js";

function initializeApp() {
	const solveBtn = document.getElementById("solve-btn");
	const resetBtn = document.getElementById("reset-btn");

	const rows = document.getElementById("rows");
	const cols = document.getElementById("cols");

	// Cek elemen HTML
	if (!solveBtn || !resetBtn || !rows || !cols) {
		console.error("Elemen HTML tidak ditemukan. Periksa ID di index.html.");
		return;
	}

	// Event tombol hitung
	solveBtn.addEventListener("click", calculateSPL);

	// Event tombol reset
	resetBtn.addEventListener("click", resetSolver);

	// Event perubahan ukuran matriks
	rows.addEventListener("change", createMatrix);
	cols.addEventListener("change", createMatrix);

	// Membuat matriks awal
	createMatrix();

	console.log("SPL Solver berhasil dijalankan!");
}

initializeApp();
