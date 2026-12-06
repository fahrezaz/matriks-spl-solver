const gcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
};

export class Fraction {
    constructor(n, d = 1n) {
        n = BigInt(n);
        d = BigInt(d);
        if (d === 0n) throw new Error("Penyebut tidak boleh nol");
        if (d < 0n) { n = -n; d = -d; }
        const k = gcd(n, d) || 1n;
        this.n = n / k;
        this.d = d / k;
    }
    add(o) { return new Fraction(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new Fraction(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new Fraction(this.n * o.n, this.d * o.d); }
    div(o) { return new Fraction(this.n * o.d, this.d * o.n); }
    neg() { return new Fraction(-this.n, this.d); }
    abs() { return this.n < 0n ? this.neg() : this; }
    isZero() { return this.n === 0n; }
    isOne() { return this.n === 1n && this.d === 1n; }
    equals(o) { return this.n === o.n && this.d === o.d; }
    toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }

    static parse(input) {
        const s = String(input).trim().replace(",", ".").replace("−", "-");
        if (s === "") return new Fraction(0n);
        const parts = s.split("/");
        if (parts.length > 2) throw new Error(`Input tidak valid: "${input}"`);
        const num = Fraction.#decimal(parts[0], input);
        if (parts.length === 1) return num;
        const den = Fraction.#decimal(parts[1], input);
        if (den.isZero()) throw new Error("Penyebut tidak boleh nol");
        return num.div(den);
    }
    static #decimal(t, asli) {
        const m = /^([+-]?)(\d*)(?:\.(\d+))?$/.exec(t.trim());
        if (!m || (m[2] === "" && !m[3])) throw new Error(`Input tidak valid: "${asli}"`);
        const frac = m[3] ?? "";
        let n = BigInt((m[2] || "0") + frac);
        if (m[1] === "-") n = -n;
        return new Fraction(n, 10n ** BigInt(frac.length));
    }
}