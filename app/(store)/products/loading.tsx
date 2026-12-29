export default function ProductsLoading() {
  return (
    <div className="bg-ivory-50 min-h-screen animate-pulse">
      <div className="bg-forest-900 py-10">
        <div className="container-site space-y-3">
          <div className="h-4 w-32 bg-forest-700 rounded" />
          <div className="h-9 w-56 bg-forest-700 rounded-lg" />
        </div>
      </div>

      <div className="container-site py-8">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-cane-100 overflow-hidden">
              <div className="aspect-square bg-[#F3ECE1]" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 w-3/4 bg-[#EFE3D3] rounded" />
                <div className="h-4 w-1/3 bg-[#E5D9C9] rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
