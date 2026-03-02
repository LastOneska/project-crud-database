/*
  app.js — Logic JavaScript untuk menghubungkan halaman HTML dengan API backend

  Fungsi-fungsi:
    loadMahasiswa()     → Ambil & tampilkan semua data di tabel
    deleteMahasiswa(id) → Hapus data (pakai confirm untuk konfirmasi)
    loadForm()          → Isi form saat mode Edit
    submitForm(event)   → Kirim data ke API (tambah / edit)
*/

const API_URL = "/api/mahasiswa";


// ========== Load & Tampilkan Data di Tabel ==========
async function loadMahasiswa() {
    const tbody = document.getElementById("tbody-mahasiswa");
    if (!tbody) return;

    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center">Belum ada data mahasiswa.</td></tr>`;
            return;
        }

        // Buat baris tabel untuk setiap data mahasiswa
        tbody.innerHTML = data
            .map(
                (m, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${m.nim}</td>
                <td>${m.nama}</td>
                <td>${m.jurusan}</td>
                <td>${m.angkatan}</td>
                <td>
                    <a href="form.html?id=${m.id}" class="btn btn-warning btn-sm">Edit</a>
                    <button onclick="deleteMahasiswa(${m.id})" class="btn btn-danger btn-sm">Hapus</button>
                </td>
            </tr>`
            )
            .join("");
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center">Gagal memuat data.</td></tr>`;
        console.error(err);
    }
}


// ========== Hapus Data (dengan konfirmasi) ==========
async function deleteMahasiswa(id) {
    // confirm() → muncul dialog OK/Cancel
    const yakin = confirm("Apakah Anda yakin ingin menghapus data ini?");
    if (!yakin) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (res.ok) {
            alert("Data mahasiswa berhasil dihapus!");
            loadMahasiswa(); // Reload tabel tanpa refresh halaman
        } else {
            alert("Gagal menghapus data.");
        }
    } catch (err) {
        alert("Terjadi kesalahan saat menghapus data.");
        console.error(err);
    }
}


// ========== Load Form (untuk mode Edit) ==========
async function loadForm() {
    // Baca parameter "id" dari URL (contoh: form.html?id=1)
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) return; // Tidak ada id = mode Tambah, biarkan kosong

    // Mode Edit — ubah judul & isi form dengan data dari API
    document.getElementById("form-title").textContent = "Edit Mahasiswa";

    try {
        const res = await fetch(`${API_URL}/${id}`);
        if (!res.ok) {
            alert("Data tidak ditemukan.");
            window.location.href = "index.html";
            return;
        }

        const m = await res.json();
        document.getElementById("nim").value = m.nim;
        document.getElementById("nama").value = m.nama;
        document.getElementById("jurusan").value = m.jurusan;
        document.getElementById("angkatan").value = m.angkatan;
    } catch (err) {
        alert("Gagal memuat data untuk diedit.");
        console.error(err);
    }
}


// ========== Submit Form (Tambah atau Edit) ==========
async function submitForm(event) {
    event.preventDefault(); // Cegah halaman reload

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    // Ambil nilai dari input form
    const body = {
        nim: document.getElementById("nim").value,
        nama: document.getElementById("nama").value,
        jurusan: document.getElementById("jurusan").value,
        angkatan: parseInt(document.getElementById("angkatan").value),
    };

    try {
        // Jika ada id → PUT (edit), jika tidak → POST (tambah)
        const url = id ? `${API_URL}/${id}` : API_URL;
        const method = id ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        if (res.ok) {
            alert(id ? "Data mahasiswa berhasil diubah!" : "Data mahasiswa berhasil ditambahkan!");
            window.location.href = "index.html";
        } else {
            alert("Gagal menyimpan data.");
        }
    } catch (err) {
        alert("Terjadi kesalahan saat menyimpan data.");
        console.error(err);
    }
}
