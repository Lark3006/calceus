import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { hapusFotoProduk, unggahFotoProduk } from './gambarApi'

const { bucket, dari } = vi.hoisted(() => {
  const bucket = { upload: vi.fn(), getPublicUrl: vi.fn(), remove: vi.fn() }
  return { bucket, dari: vi.fn(() => bucket) }
})

vi.mock('./supabaseClient', () => ({ supabase: { storage: { from: dari } } }))
vi.mock('./gambarKanvas', () => ({
  kecilkanGambar: vi.fn().mockResolvedValue({ blob: new Blob(['x']), tipe: 'image/webp' }),
}))

const dasar = 'https://abc.supabase.co/storage/v1/object/public/product-images/'

describe('gambarApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('VITE_SUPABASE_URL', 'https://abc.supabase.co')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('mengunggah hasil pengecilan dengan nama unik dan mengembalikan alamat publik', async () => {
    bucket.upload.mockResolvedValue({ error: null })
    bucket.getPublicUrl.mockReturnValue({ data: { publicUrl: `${dasar}a.webp` } })

    await expect(unggahFotoProduk(new File(['x'], 'a.png', { type: 'image/png' }))).resolves.toBe(`${dasar}a.webp`)
    expect(bucket.upload).toHaveBeenCalledWith(
      expect.stringMatching(/\.webp$/),
      expect.any(Blob),
      expect.objectContaining({ contentType: 'image/webp', upsert: false }),
    )
  })

  it('meneruskan galat penyimpanan', async () => {
    bucket.upload.mockResolvedValue({ error: { message: 'terlalu besar', statusCode: '413' } })
    await expect(unggahFotoProduk(new File(['x'], 'a.png', { type: 'image/png' }))).rejects.toMatchObject({
      statusCode: '413',
    })
  })

  it('menghapus berkas berdasarkan alamat publiknya', async () => {
    bucket.remove.mockResolvedValue({ error: null })
    await hapusFotoProduk(`${dasar}a.webp`)
    expect(bucket.remove).toHaveBeenCalledWith(['a.webp'])
  })

  it('tidak menghapus apa pun untuk alamat dari luar bucket', async () => {
    await hapusFotoProduk('https://lain.example/foto.jpg')
    expect(bucket.remove).not.toHaveBeenCalled()
  })
})