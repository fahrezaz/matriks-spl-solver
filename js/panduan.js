const dlg = document.getElementById("dlg-panduan");

document.getElementById("btn-panduan").addEventListener("click", () => dlg.showModal());
document.getElementById("tutup-panduan").addEventListener("click", () => dlg.close());

document.getElementById("mulai-panduan").addEventListener("click", () => {
    dlg.close();
    document.getElementById("solver").scrollIntoView({ behavior: "smooth" });
});

dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
});