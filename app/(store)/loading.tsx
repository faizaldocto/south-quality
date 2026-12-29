export default function StoreLoading() {
  return (
    <div className="bg-[#FAF6F0] min-h-screen animate-pulse">
      {/* Hero Skeleton */}
      <div className="w-full h-[380px] sm:h-[500px] bg-[#E8DFD1]" />

      {/* Category Strip Skeleton */}
      <div className="container-content py-12 space-y-8">
        <div className="h-8 w-56 bg-[#E5D9C9] rounded-lg mx-auto" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] rounded-xl bg-[#EFE3D3]" />
          ))}
        </div>
      </div>
    </div>
  );
}
