import { solveSPL } from "./solver.js";

const rows = document.getElementById("rows");
const cols = document.getElementById("cols");
const matrixContainer = document.getElementById("matrix-container");

const solveBtn = document.getElementById("solve-btn");
const resetBtn = document.getElementById("reset-btn");

const resultSection = document.getElementById("result-section");
const errorMessage = document.getElementById("error-message");

function createMatrix() {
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

			row.push(input.value || "0");
		}

		const constant = matrixContainer.querySelector(
			`[data-row="${i}"][data-col="${m}"]`,
		);

		A.push(row);
		b.push(constant.value || "0");
	}

	return { A, b };
}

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

function displayResult(result) {
	const status = document.getElementById("solution-status");
	const values = document.getElementById("solution-values");
	const steps = document.getElementById("steps-container");
	const verification = document.getElementById("verification-container");

	status.textContent = result.pesan;
	values.innerHTML = "";
	steps.innerHTML = "";
	verification.innerHTML = "";

	result.solusi.forEach((item) => {
		const div = document.createElement("div");
		div.className = "solution-item";
		div.textContent = `${item.variabel} = ${item.teks}`;
		values.appendChild(div);
	});

	if (result.jenis === "tidak_ada") {
		values.textContent = "Tidak terdapat solusi.";
	}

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
		steps.appendChild(div);
	});

	if (result.verifikasi.length === 0) {
		verification.textContent =
			"Tidak dapat diverifikasi karena sistem tidak memiliki solusi.";
	} else {
		result.verifikasi.forEach((item) => {
			const p = document.createElement("p");
			p.textContent = `Persamaan ${item.persamaan}: ${item.lolos ? "✓ Lolos" : "✗ Tidak lolos"}`;

			verification.appendChild(p);
		});
	}

	resultSection.classList.remove("hidden");
	resultSection.scrollIntoView({ behavior: "smooth" });
}

solveBtn.addEventListener("click", () => {
	try {
		errorMessage.textContent = "";

		const { A, b } = getMatrix();
		const result = solveSPL(A, b);

		displayResult(result);
	} catch (error) {
		errorMessage.textContent = error.message;
	}
});

resetBtn.addEventListener("click", () => {
	createMatrix();

	resultSection.classList.add("hidden");
	errorMessage.textContent = "";
});

rows.addEventListener("change", createMatrix);
cols.addEventListener("change", createMatrix);

createMatrix();
