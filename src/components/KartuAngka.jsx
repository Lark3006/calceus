function KartuAngka({ judul, nilai, id }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-sm text-muted">{judul}</p>
      <p data-testid={id} className="mt-1 text-2xl font-bold text-navy">
        {nilai}
      </p>
    </div>
  )
}

export default KartuAngka