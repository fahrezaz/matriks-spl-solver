import { Fraction } from "./fraction.js";

// Nama variabel otomatis
const NAMA = (i) => {
	const dasar = ["x", "y", "z"];
	return dasar[i] ?? `x${i + 1}`;
};

// Nama parameter otomatis
const PARAM = (i) => {
	const dasar = ["t", "s", "r", "u", "v", "w", "p", "q", "a", "b"];
	return dasar[i] ?? `t${i + 1}`;
};

const SATU = new Fraction(1n);
const NOL = new Fraction(0n);

const salin = (M) => M.map((r) => r.slice());
const teks = (M) => M.map((r) => r.map(String));

const kali = (f) => (f.isOne() ? "" : f.d === 1n ? `${f}·` : `(${f})·`);

function rangkai(c, suku) {
	const out = [];

	if (!c.isZero() || suku.every((s) => s.k.isZero())) {
		out.push(String(c));
	}

	for (const { k, nama } of suku) {
		if (k.isZero()) continue;

		const a = k.abs();
		const badan = (a.isOne() ? "" : a.d === 1n ? `${a}` : `(${a})`) + nama;

		if (out.length === 0) {
			out.push((k.n < 0n ? "-" : "") + badan);
		} else {
			out.push((k.n < 0n ? "− " : "+ ") + badan);
		}
	}

	return out.join(" ");
}

/**
 * Menyelesaikan SPL dengan eliminasi Gauss-Jordan.
 * @param {Array<Array<string|number>>} A Koefisien (n x m)
 * @param {Array<string|number>} b Ruas kanan (n)
 */
export function solveSPL(A, b) {
	// Validasi input
	if (!Array.isArray(A) || A.length === 0) {
		throw new Error("Matriks koefisien tidak boleh kosong.");
	}

	if (!Array.isArray(b) || b.length !== A.length) {
		throw new Error(
			"Jumlah nilai ruas kanan harus sama dengan jumlah baris matriks.",
		);
	}

	if (!Array.isArray(A[0]) || A[0].length === 0) {
		throw new Error("Matriks harus memiliki minimal satu variabel.");
	}

	const n = A.length;
	const m = A[0].length;

	if (A.some((r) => !Array.isArray(r) || r.length !== m)) {
		throw new Error("Jumlah kolom setiap baris harus sama.");
	}

	// Mengubah nilai menjadi Fraction
	const Af = A.map((r) => r.map((v) => Fraction.parse(v)));
	const bf = b.map((v) => Fraction.parse(v));

	// Membuat matriks augmented
	const M = Af.map((r, i) => [...r, bf[i]]);

	const langkah = [
		{
			keterangan: "Matriks augmented awal",
			kalimat: "",
			matriks: teks(M),
		},
	];

	const catat = (keterangan, kalimat) =>
		langkah.push({
			keterangan,
			kalimat,
			matriks: teks(M),
		});

	let baris = 0;
	const pivot = [];

	// Eliminasi Gauss-Jordan
	for (let k = 0; k < m && baris < n; k++) {
		let p = -1;

		for (let i = baris; i < n; i++) {
			if (!M[i][k].isZero()) {
				p = i;
				break;
			}
		}

		// Jika tidak ditemukan pivot
		if (p === -1) {
			catat(
				`Kolom ${k + 1} tanpa pivot`,
				`Semua elemen kolom ${k + 1} dari baris ${baris + 1} ke bawah bernilai 0, jadi ${NAMA(k)} menjadi variabel bebas.`,
			);

			continue;
		}

		// Menukar baris jika diperlukan
		if (p !== baris) {
			[M[p], M[baris]] = [M[baris], M[p]];

			catat(
				`R${baris + 1} ↔ R${p + 1}`,
				`Baris ${baris + 1} ditukar dengan baris ${p + 1} karena pivotnya 0.`,
			);
		}

		// Membuat pivot menjadi 1
		const pv = M[baris][k];

		if (!pv.isOne()) {
			M[baris] = M[baris].map((v) => v.div(pv));

			catat(
				`R${baris + 1} ← R${baris + 1} ÷ ${pv.d === 1n ? pv : `(${pv})`}`,
				`Baris ${baris + 1} dibagi ${pv} agar pivot bernilai 1.`,
			);
		}

		// Menghilangkan elemen selain pivot
		for (let i = 0; i < n; i++) {
			if (i === baris || M[i][k].isZero()) {
				continue;
			}

			const f = M[i][k];

			M[i] = M[i].map((v, j) => v.sub(f.mul(M[baris][j])));

			const op = f.n > 0n ? "−" : "+";
			const kata = f.n > 0n ? "dikurangi" : "ditambah";
			const a = f.abs();

			catat(
				`R${i + 1} ← R${i + 1} ${op} ${kali(a)}R${baris + 1}`,
				`Baris ${i + 1} ${kata} ${a.isOne() ? "" : a + " kali "}baris ${baris + 1}.`,
			);
		}

		pivot.push(k);
		baris++;
	}

	// Memeriksa apakah terdapat kontradiksi
	const bentukNol = M.findIndex(
		(r) => r.slice(0, m).every((v) => v.isZero()) && !r[m].isZero(),
	);

	// Menentukan variabel bebas
	const bebas = [...Array(m).keys()].filter((k) => !pivot.includes(k));

	let jenis,
		pesan,
		solusi = [];

	// Kondisi 1: Tidak ada solusi
	if (bentukNol !== -1) {
		jenis = "tidak_ada";

		pesan = `Baris ${bentukNol + 1} berbentuk 0 = ${M[bentukNol][m]}, sebuah kontradiksi. Sistem tidak memiliki solusi.`;
	}

	// Kondisi 2: Banyak solusi
	else if (bebas.length > 0) {
		jenis = "banyak";

		const nama = {};

		bebas.forEach((k, i) => {
			nama[k] = PARAM(i);
		});

		solusi = Array.from({ length: m }, (_, k) => {
			const v = NAMA(k);

			if (bebas.includes(k)) {
				return {
					variabel: v,
					teks: nama[k],
				};
			}

			const q = pivot.indexOf(k);

			return {
				variabel: v,
				teks: rangkai(
					M[q][m],
					bebas.map((f) => ({
						k: M[q][f].neg(),
						nama: nama[f],
					})),
				),
			};
		});

		pesan = `Hanya ada ${pivot.length} pivot untuk ${m} variabel, sehingga ${bebas
			.map((k) => `${NAMA(k)} = ${nama[k]}`)
			.join(", ")} dijadikan parameter bebas.`;
	}

	// Kondisi 3: Solusi tunggal
	else {
		jenis = "tunggal";

		pesan = "Setiap variabel memiliki pivot, sehingga solusinya tunggal.";

		solusi = Array.from({ length: m }, (_, k) => {
			const nilai = M[pivot.indexOf(k)][m];

			return {
				variabel: NAMA(k),
				teks: String(nilai),
				pembilang: String(nilai.n),
				penyebut: String(nilai.d),
			};
		});
	}

	return {
		jenis,
		langkah,
		solusi,
		verifikasi: verifikasi(Af, bf, jenis, M, pivot, bebas, m),
		pesan,
	};
}

// Verifikasi hasil penyelesaian
function verifikasi(A, b, jenis, M, pivot, bebas, m) {
	if (jenis === "tidak_ada") {
		return [];
	}

	const nilai = Array.from({ length: m }, (_, k) => {
		if (jenis === "tunggal") {
			return {
				c: M[pivot.indexOf(k)][m],
				p: {},
			};
		}

		if (bebas.includes(k)) {
			return {
				c: NOL,
				p: { [k]: SATU },
			};
		}

		const q = pivot.indexOf(k);
		const p = {};

		bebas.forEach((f) => {
			p[f] = M[q][f].neg();
		});

		return {
			c: M[q][m],
			p,
		};
	});

	return A.map((baris, i) => {
		let kiri = NOL;
		const par = {};

		baris.forEach((a, k) => {
			kiri = kiri.add(a.mul(nilai[k].c));

			for (const f in nilai[k].p) {
				par[f] = (par[f] ?? NOL).add(a.mul(nilai[k].p[f]));
			}
		});

		const parameterHilang = Object.values(par).every((v) => v.isZero());

		return {
			persamaan: i + 1,
			kiri: String(kiri),
			kanan: String(b[i]),
			lolos: kiri.equals(b[i]) && parameterHilang,
		};
	});
}
