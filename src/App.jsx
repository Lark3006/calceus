import { Routes, Route } from 'react-router-dom'

function Sementara({ judul }) {
  return (
    <div className="min-h-screen bg-surface p-8">
      <h1 className="text-3xl font-bold text-navy">{judul}</h1>
      <p className="mt-2 text-muted">Halaman sementara.</p>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Sementara judul="Calceus" />} />
      <Route path="/login" element={<Sementara judul="Login" />} />
    </Routes>
  )
}

export default App