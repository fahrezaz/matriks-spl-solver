import { Fraction } from "./fraction.js";

const NAMA = ["x", "y", "z"];
const PARAM = ["t", "s"];
const SATU = new Fraction(1n);
const NOL = new Fraction(0n);

const salin = (M) => M.map((r) => r.slice());
const teks = (M) => M.map((r) => r.map(String));
const kali = (f) => (f.isOne() ? "" : f.d === 1n ? `${f}·` : `(${f})·`);

function rangkai(c, suku) {
    const out = [];
    if (!c.isZero() || suku.every((s) => s.k.isZero())) out.push(String(c));
    for (const { k, nama } of suku) {
        if (k.isZero()) continue;
        const a = k.abs();
        const badan = (a.isOne() ? "" : a.d === 1n ? `${a}` : `(${a})`) + nama;
        if (out.length === 0) out.push((k.n < 0n ? "-" : "") + badan);
        else out.push((k.n < 0n ? "− " : "+ ") + badan);
    }
    return out.join(" ");
}

/**
 * Menyelesaikan SPL dengan eliminasi Gauss-Jordan.
 * @param {Array<Array<string|number>>} A  koefisien (n x m)
 * @param {Array<string|number>} b  ruas kanan (n)
 */
export function solveSPL(A, b) {
    const n = A.length, m = A[0].length;
    const Af = A.map((r) => r.map((v) => Fraction.parse(v)));
    const bf = b.map((v) => Fraction.parse(v));
    const M = Af.map((r, i) => [...r, bf[i]]);

    const langkah = [{ keterangan: "Matriks augmented awal", kalimat: "", matriks: teks(M) }];
    const catat = (keterangan, kalimat) => langkah.push({ keterangan, kalimat, matriks: teks(M) });

    let baris = 0;
    const pivot = [];
    for (let k = 0; k < m && baris < n; k++) {
        let p = -1;
        for (let i = baris; i < n; i++) if (!M[i][k].isZero()) { p = i; break; }
        if (p === -1) {
            catat(`Kolom ${k + 1} tanpa pivot`,
                `Semua elemen kolom ${k + 1} dari baris ${baris + 1} ke bawah bernilai 0, jadi ${NAMA[k]} menjadi variabel bebas.`);
            continue;
        }
        if (p !== baris) {
            [M[p], M[baris]] = [M[baris], M[p]];
            catat(`R${baris + 1} ↔ R${p + 1}`, `Baris ${baris + 1} ditukar dengan baris ${p + 1} karena pivotnya 0.`);
        }
        const pv = M[baris][k];
        if (!pv.isOne()) {
            M[baris] = M[baris].map((v) => v.div(pv));
            catat(`R${baris + 1} ← R${baris + 1} ÷ ${pv.d === 1n ? pv : `(${pv})`}`,
                `Baris ${baris + 1} dibagi ${pv} agar pivot bernilai 1.`);
        }
        for (let i = 0; i < n; i++) {
            if (i === baris || M[i][k].isZero()) continue;
            const f = M[i][k];
            M[i] = M[i].map((v, j) => v.sub(f.mul(M[baris][j])));
            const op = f.n > 0n ? "−" : "+", kata = f.n > 0n ? "dikurangi" : "ditambah", a = f.abs();
            catat(`R${i + 1} ← R${i + 1} ${op} ${kali(a)}R${baris + 1}`,
                `Baris ${i + 1} ${kata} ${a.isOne() ? "" : a + " kali "}baris ${baris + 1}.`);
        }
        pivot.push(k);
        baris++;
    }

    const bentukNol = M.findIndex((r) => r.slice(0, m).every((v) => v.isZero()) && !r[m].isZero());
    const bebas = [...Array(m).keys()].filter((k) => !pivot.includes(k));
    let jenis, pesan, solusi = [];

    if (bentukNol !== -1) {
        jenis = "tidak_ada";
        pesan = `Baris ${bentukNol + 1} berbentuk 0 = ${M[bentukNol][m]}, sebuah kontradiksi. Sistem tidak memiliki solusi.`;
    } else if (bebas.length > 0) {
        jenis = "banyak";
        const nama = {};
        bebas.forEach((k, i) => (nama[k] = PARAM[i]));
        solusi = NAMA.slice(0, m).map((v, k) => {
            if (bebas.includes(k)) return { variabel: v, teks: nama[k] };
            const q = pivot.indexOf(k);
            return { variabel: v, teks: rangkai(M[q][m], bebas.map((f) => ({ k: M[q][f].neg(), nama: nama[f] }))) };
        });
        pesan = `Hanya ada ${pivot.length} pivot untuk ${m} variabel, sehingga ${bebas
            .map((k) => `${NAMA[k]} = ${nama[k]}`).join(", ")} dijadikan parameter bebas.`;
    } else {
        jenis = "tunggal";
        pesan = "Setiap variabel memiliki pivot, sehingga solusinya tunggal.";
        solusi = NAMA.slice(0, m).map((v, k) => {
            const nilai = M[pivot.indexOf(k)][m];
            return { variabel: v, teks: String(nilai), pembilang: String(nilai.n), penyebut: String(nilai.d) };
        });
    }

    return { jenis, langkah, solusi, verifikasi: verifikasi(Af, bf, jenis, M, pivot, bebas, m), pesan };
}

function verifikasi(A, b, jenis, M, pivot, bebas, m) {
    if (jenis === "tidak_ada") return [];
    const nilai = Array.from({ length: m }, (_, k) => {
        if (jenis === "tunggal") return { c: M[pivot.indexOf(k)][m], p: {} };
        if (bebas.includes(k)) return { c: NOL, p: { [k]: SATU } };
        const q = pivot.indexOf(k), p = {};
        bebas.forEach((f) => (p[f] = M[q][f].neg()));
        return { c: M[q][m], p };
    });
    return A.map((baris, i) => {
        let kiri = NOL;
        const par = {};
        baris.forEach((a, k) => {
            kiri = kiri.add(a.mul(nilai[k].c));
            for (const f in nilai[k].p) par[f] = (par[f] ?? NOL).add(a.mul(nilai[k].p[f]));
        });
        const parameterHilang = Object.values(par).every((v) => v.isZero());
        return { persamaan: i + 1, kiri: String(kiri), kanan: String(b[i]), lolos: kiri.equals(b[i]) && parameterHilang };
    });
}