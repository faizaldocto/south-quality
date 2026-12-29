export default function ProductDetailLoading() {
  return (
    <div className="bg-ivory-50 min-h-screen py-10 animate-pulse">
      <div className="container-site grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="aspect-square rounded-2xl bg-[#EFE3D3]" />
        <div className="space-y-4 py-2">
          <div className="h-4 w-28 bg-[#E5D9C9] rounded" />
          <div className="h-9 w-3/4 bg-[#E5D9C9] rounded-lg" />
          <div className="h-8 w-36 bg-[#EFE3D3] rounded-lg" />
          <div className="h-20 w-full bg-[#EFE3D3] rounded-xl" />
          <div className="h-12 w-full bg-[#D9B78D]/50 rounded-xl" />
          <div className="h-12 w-full bg-[#EFE3D3] rounded-xl" />
        </div>
      </div>
    </div>
  );
}
