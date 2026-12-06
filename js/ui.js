import { solveSPL } from "../src/solver.js";

// Mengambil elemen HTML
const rows = document.getElementById("rows");
const cols = document.getElementById("cols");
const matrixContainer = document.getElementById("matrix-container");

const resultSection = document.getElementById("result-section");
const errorMessage = document.getElementById("error-message");

const solutionStatus = document.getElementById("solution-status");
const solutionValues = document.getElementById("solution-values");
const stepsContainer = document.getElementById("steps-container");
const verificationContainer = document.getElementById("verification-container");

// Membuat input matriks

export function createMatrix() {
	const n = Number(rows.value);
	const m = Number(cols.value);

	if (
		!Number.isInteger(n) ||
		!Number.isInteger(m) ||
		n < 1 ||
		n > 10 ||
		m < 1 ||
		m > 10
	) {
		errorMessage.textContent =
			"Jumlah persamaan dan variabel harus antara 1 sampai 10.";

		matrixContainer.innerHTML = "";
		return;
	}

	errorMessage.textContent = "";
	matrixContainer.innerHTML = "";

	const grid = document.createElement("div");
	grid.className = "matrix-grid";
	grid.style.gridTemplateColumns = `repeat(${m + 1}, 75px)`;

	for (let i = 0; i < n; i++) {
		for (let j = 0; j <= m; j++) {
			const input = document.createElement("input");

			input.type = "text";
			input.placeholder = "0";
			input.inputMode = "decimal";

			input.dataset.row = i;
			input.dataset.col = j;

			if (j === m) {
				input.classList.add("constant");
			}

			grid.appendChild(input);
		}
	}

	matrixContainer.appendChild(grid);
}

// Mengambil nilai input matriks
function getMatrix() {
	const n = Number(rows.value);
	const m = Number(cols.value);

	const A = [];
	const b = [];

	for (let i = 0; i < n; i++) {
		const row = [];

		for (let j = 0; j < m; j++) {
			const input = matrixContainer.querySelector(
				`[data-row="${i}"][data-col="${j}"]`,
			);

			row.push(input.value.trim() || "0");
		}

		const constant = matrixContainer.querySelector(
			`[data-row="${i}"][data-col="${m}"]`,
		);

		A.push(row);
		b.push(constant.value.trim() || "0");
	}

	return { A, b };
}

// Membuat tabel matriks augmented
function displayMatrix(matrix) {
	const table = document.createElement("table");

	matrix.forEach((row) => {
		const tr = document.createElement("tr");

		row.forEach((value, index) => {
			const td = document.createElement("td");

			td.textContent = value;

			if (index === row.length - 1) {
				td.style.borderLeft = "2px solid #3157D5";
			}

			tr.appendChild(td);
		});

		table.appendChild(tr);
	});

	return table;
}

// Menampilkan hasil penyelesaian
function displayResult(result) {
	solutionStatus.textContent = result.pesan;

	solutionValues.innerHTML = "";
	stepsContainer.innerHTML = "";
	verificationContainer.innerHTML = "";

	// Status solusi
	const statusLabel = document.createElement("p");

	const statusText = {
		tunggal: "Solusi Tunggal",
		banyak: "Banyak Solusi",
		tidak_ada: "Tidak Ada Solusi",
	};

	statusLabel.textContent = statusText[result.jenis] || "Hasil Penyelesaian";

	statusLabel.className = `status-${result.jenis}`;

	solutionStatus.prepend(statusLabel);

	// Nilai variabel
	if (result.jenis === "tidak_ada") {
		solutionValues.textContent = "Sistem tidak memiliki solusi.";
	} else {
		result.solusi.forEach((item) => {
			const div = document.createElement("div");

			div.className = "solution-item";
			div.textContent = `${item.variabel} = ${item.teks}`;

			solutionValues.appendChild(div);
		});
	}

	// Langkah penyelesaian
	result.langkah.forEach((step, index) => {
		const div = document.createElement("div");
		div.className = "step-item";

		const title = document.createElement("strong");
		title.textContent = `${index + 1}. ${step.keterangan}`;

		const description = document.createElement("p");
		description.textContent = step.kalimat;

		const matrix = document.createElement("div");
		matrix.className = "step-matrix";

		matrix.appendChild(displayMatrix(step.matriks));

		div.append(title, description, matrix);
		stepsContainer.appendChild(div);
	});

	// Verifikasi hasil
	if (result.verifikasi.length === 0) {
		verificationContainer.textContent =
			"Tidak ada solusi yang dapat diverifikasi.";
	} else {
		result.verifikasi.forEach((item) => {
			const div = document.createElement("div");
			div.className = "verification-item";

			const icon = item.lolos ? "✓" : "✗";

			div.textContent = `${icon} Persamaan ${item.persamaan}: ${
				item.lolos ? "Lolos verifikasi" : "Tidak lolos"
			}`;

			verificationContainer.appendChild(div);
		});
	}

	resultSection.classList.remove("hidden");
}

// Menjalankan solver
export function calculateSPL() {
	try {
		errorMessage.textContent = "";

		const { A, b } = getMatrix();

		const result = solveSPL(A, b);

		displayResult(result);

		resultSection.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	} catch (error) {
		errorMessage.textContent = error.message;
		resultSection.classList.add("hidden");
	}
}

// Reset input dan hasil
export function resetSolver() {
	createMatrix();

	resultSection.classList.add("hidden");
	errorMessage.textContent = "";
}
