import { solveSPL } from "src/solver.js";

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

	matrixContainer.innerHTML = "";

	const grid = document.createElement("div");
	grid.className = "matrix-grid";
	grid.style.gridTemplateColumns = `repeat(${m + 1}, auto)`;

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

// Mengambil nilai matriks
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

// Membuat tampilan matriks hasil
function displayMatrix(matrix) {
	const table = document.createElement("table");

	matrix.forEach((row) => {
		const tr = document.createElement("tr");

		row.forEach((value) => {
			const td = document.createElement("td");
			td.textContent = value;
			tr.appendChild(td);
		});

		table.appendChild(tr);
	});

	return table;
}

// Menampilkan hasil solver
function displayResult(result) {
	solutionStatus.textContent = result.pesan;

	solutionValues.innerHTML = "";
	stepsContainer.innerHTML = "";
	verificationContainer.innerHTML = "";

	result.solusi.forEach((item) => {
		const div = document.createElement("div");

		div.className = "solution-item";
		div.textContent = `${item.variabel} = ${item.teks}`;

		solutionValues.appendChild(div);
	});

	if (result.jenis === "tidak_ada") {
		solutionValues.textContent = "Tidak terdapat solusi.";
	}

	// Menampilkan langkah Gauss-Jordan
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

	// Menampilkan verifikasi
	if (result.verifikasi.length === 0) {
		verificationContainer.textContent =
			"Sistem tidak memiliki solusi untuk diverifikasi.";
	} else {
		result.verifikasi.forEach((item) => {
			const p = document.createElement("p");

			p.textContent = `Persamaan ${item.persamaan}: ${
				item.lolos ? "✓ Lolos" : "✗ Tidak lolos"
			}`;

			verificationContainer.appendChild(p);
		});
	}

	resultSection.classList.remove("hidden");
}

// Menjalankan perhitungan
export function calculateSPL() {
	try {
		errorMessage.textContent = "";

		const { A, b } = getMatrix();

		const result = solveSPL(A, b);

		displayResult(result);

		resultSection.scrollIntoView({
			behavior: "smooth",
		});
	} catch (error) {
		errorMessage.textContent = error.message;
	}
}

// Reset tampilan
export function resetSolver() {
	createMatrix();

	resultSection.classList.add("hidden");
	errorMessage.textContent = "";
}
