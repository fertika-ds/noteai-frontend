"use client"// singkatnya untuk memberitahu Next.js bahwa komponen ini adalah komponen client-side, bukan server-side. Ini penting karena kita menggunakan state dan efek yang hanya bisa dijalankan di client-side.

import { useState, useEffect } from "react"

export default function Home() {

  // ── STATE ──────────────────────────────────────────
  const [notes, setNotes] = useState<any[]>([]) //Array untuk menyimpan catatan. Awalnya kosong, nanti diisi dengan data dari backend 
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [showForm, setShowForm] = useState(false)

  // ── AMBIL SEMUA CATATAN SAAT HALAMAN DIBUKA ────────
  useEffect(() => {
    ambilCatatan()
  }, [])

  // ── FUNGSI AMBIL CATATAN ───────────────────────────
  async function ambilCatatan() {
    setLoading(true)
    const res = await fetch("http://localhost:8000/notes/") //caranya dengan mengirim request GET ke endpoint /notes/ di backend. Kita menggunakan fetch API untuk melakukan ini.
    const data = await res.json()
    setNotes(data)
    setLoading(false)
  }

  // ── FUNGSI TAMBAH CATATAN ──────────────────────────
  async function tambahCatatan() {
    if (!title || !content) return
    const res = await fetch("http://localhost:8000/notes/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content })
    })
    const data = await res.json()
    setNotes([data, ...notes])
    setTitle("")
    setContent("")
    setShowForm(false)
  }

  // ── FUNGSI SEARCH ──────────────────────────────────
  async function searchCatatan() {
    if (!query) return ambilCatatan()
    setLoading(true)
    const res = await fetch("http://localhost:8000/notes/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, limit: 5 })
    })
    const data = await res.json()
    setNotes(data)
    setLoading(false)
  }
  // ── FUNGSI HAPUS CATATAN ──────────────────────────
  async function hapusCatatan(id: string) {
  await fetch(`http://localhost:8000/notes/${id}`, {
    method: "DELETE"
  })
  setNotes(notes.filter((note) => note.id !== id))
}

  // ── TAMPILAN ───────────────────────────────────────
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-blue-600 mb-2">
          📘 NoteAI
        </h1>
        <p className="text-gray-500 mb-8">
          Aplikasi catatan dengan pencarian berbasis AI
        </p>

        {/* Search Bar */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Cari catatan berdasarkan makna..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={searchCatatan}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Cari
          </button>
        </div>

        {/* Tombol Tambah Catatan */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg mb-6 hover:bg-green-700"
        >
          {showForm ? "Batal" : "+ Catatan Baru"}
        </button>

        {/* Form Tambah Catatan */}
        {showForm && (
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <input
              type="text"
              placeholder="Judul catatan..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded mb-3 focus:outline-none focus:border-blue-500"
            />
            <textarea
              placeholder="Isi catatan..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded mb-3 focus:outline-none focus:border-blue-500"
              rows={4}
            />
            <button
              onClick={tambahCatatan}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Simpan Catatan
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <p className="text-gray-500 text-center">Loading...</p>
        )}
        {/* List Catatan */}
        <div className="space-y-4">
        {notes.map((note) => (
        <div key={note.id} className="bg-white p-4 rounded-lg shadow">
        <div className="flex justify-between items-start">
        <div>
          <h2 className="font-semibold text-gray-800">{note.title}</h2>
          <p className="text-gray-500 text-sm mt-1">{note.content}</p>
          {note.similarity && (
          <p className="text-blue-400 text-xs mt-2">
              Kemiripan: {(note.similarity * 100).toFixed(1)}%
          </p>
          )}
        </div>
        <button
          onClick={() => hapusCatatan(note.id)}
          className="text-red-400 hover:text-red-600 text-sm ml-4"
        >
          Hapus
        </button>
      </div>
    </div>
  ))}
</div>
      </div>
    </main>
  )
}