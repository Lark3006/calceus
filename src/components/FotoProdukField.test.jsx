import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FotoProdukField from './FotoProdukField'

const kosong = { berkas: null, hapus: false }

describe('FotoProdukField', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:pratinjau')
    URL.revokeObjectURL = vi.fn()
  })

  it('menampilkan pengganti jika belum ada foto', () => {
    render(<FotoProdukField urlSaatIni={null} nilai={kosong} onUbah={vi.fn()} />)
    expect(screen.getByText('Belum ada foto')).toBeTruthy()
    expect(screen.queryByText('Hapus foto')).toBeNull()
  })

  it('menampilkan foto yang sudah ada', () => {
    render(<FotoProdukField urlSaatIni="https://x/lama.webp" nilai={kosong} onUbah={vi.fn()} />)
    expect(screen.getByAltText('Foto produk').getAttribute('src')).toBe('https://x/lama.webp')
    expect(screen.getByText('Ganti foto')).toBeTruthy()
    expect(screen.getByText('Hapus foto')).toBeTruthy()
  })

  it('memanggil onUbah saat berkas yang valid dipilih', () => {
    const onUbah = vi.fn()
    const berkas = new File(['x'], 'sepatu.png', { type: 'image/png' })
    render(<FotoProdukField urlSaatIni={null} nilai={kosong} onUbah={onUbah} />)
    fireEvent.change(screen.getByLabelText('Pilih foto'), { target: { files: [berkas] } })
    expect(onUbah).toHaveBeenCalledWith({ berkas, hapus: false })
  })

  it('menolak format yang tidak didukung', () => {
    const onUbah = vi.fn()
    const berkas = new File(['x'], 'animasi.gif', { type: 'image/gif' })
    render(<FotoProdukField urlSaatIni={null} nilai={kosong} onUbah={onUbah} />)
    fireEvent.change(screen.getByLabelText('Pilih foto'), { target: { files: [berkas] } })
    expect(screen.getByText('Format foto harus JPEG, PNG, atau WebP.')).toBeTruthy()
    expect(onUbah).not.toHaveBeenCalled()
  })

  it('menandai foto yang ada untuk dihapus', () => {
    const onUbah = vi.fn()
    render(<FotoProdukField urlSaatIni="https://x/lama.webp" nilai={kosong} onUbah={onUbah} />)
    fireEvent.click(screen.getByText('Hapus foto'))
    expect(onUbah).toHaveBeenCalledWith({ berkas: null, hapus: true })
  })

  it('menyembunyikan foto lama setelah ditandai untuk dihapus', () => {
    render(<FotoProdukField urlSaatIni="https://x/lama.webp" nilai={{ berkas: null, hapus: true }} onUbah={vi.fn()} />)
    expect(screen.getByText('Belum ada foto')).toBeTruthy()
    expect(screen.queryByAltText('Foto produk')).toBeNull()
  })
})