import test from "node:test";
import assert from "node:assert/strict";
import { solveSPL } from "../src/solver.js";

const nilai = (h) => h.solusi.map((s) => s.teks);
const semuaLolos = (h) => h.verifikasi.every((v) => v.lolos);

test("1. Solusi tunggal: x + 2y = 5; 3x − y = 1", () => {
    const h = solveSPL([[1, 2], [3, -1]], [5, 1]);
    assert.equal(h.jenis, "tunggal");
    assert.deepEqual(nilai(h), ["1", "2"]);
    assert.ok(semuaLolos(h));
});

test("2. Solusi banyak: x + y = 2; 2x + 2y = 4", () => {
    const h = solveSPL([[1, 1], [2, 2]], [2, 4]);
    assert.equal(h.jenis, "banyak");
    assert.deepEqual(nilai(h), ["2 − t", "t"]);
    assert.ok(semuaLolos(h));
});

test("3. Tidak ada solusi: x + y = 1; x + y = 2", () => {
    const h = solveSPL([[1, 1], [1, 1]], [1, 2]);
    assert.equal(h.jenis, "tidak_ada");
});

test("4. Hasil pecahan: 2x + y = 1; x − 3y = 2", () => {
    const h = solveSPL([[2, 1], [1, -3]], [1, 2]);
    assert.deepEqual(nilai(h), ["5/7", "-3/7"]);
    assert.ok(semuaLolos(h));
});

test("5. Tiga variabel: x+y+z=6; 2x−y+z=3; x+2y−z=2", () => {
    const h = solveSPL([[1, 1, 1], [2, -1, 1], [1, 2, -1]], [6, 3, 2]);
    assert.deepEqual(nilai(h), ["1", "2", "3"]);
    assert.ok(semuaLolos(h));
});

test("6. Pivot nol memicu tukar baris", () => {
    const h = solveSPL([[0, 1, 1], [1, 1, 1], [1, 0, 2]], [5, 6, 7]);
    assert.ok(h.langkah.some((l) => l.keterangan.includes("↔")));
    assert.equal(h.jenis, "tunggal");
    assert.ok(semuaLolos(h));
});

test("7. Tiga variabel, solusi banyak, dan verifikasi lolos", () => {
    const h = solveSPL([[1, 1, 1], [2, 2, 2], [1, -1, 0]], [3, 6, 0]);
    assert.equal(h.jenis, "banyak");
    assert.ok(semuaLolos(h));
});

test("8. Tiga variabel tanpa solusi", () => {
    const h = solveSPL([[1, 1, 1], [1, 1, 1], [0, 1, 0]], [1, 2, 3]);
    assert.equal(h.jenis, "tidak_ada");
});

test("9. Input pecahan dan desimal: (1/2)x + 0,5y = 1; x − y = 0", () => {
    const h = solveSPL([["1/2", "0,5"], [1, -1]], [1, 0]);
    assert.deepEqual(nilai(h), ["1", "1"]);
    assert.ok(semuaLolos(h));
});

test("10. Keterangan verbal sesuai soal", () => {
    const h = solveSPL([[1, 2], [3, -1]], [5, 1]);
    assert.ok(h.langkah.some((l) => l.kalimat.includes("Baris 2 dikurangi 3 kali baris 1")));
});
