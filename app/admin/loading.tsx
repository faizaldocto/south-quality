export default function AdminLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 bg-[#E5D9C9] rounded-lg" />
        <div className="h-4 w-80 bg-[#EFE3D3] rounded" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-white border border-[#E5D9C9]" />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-white border border-[#E5D9C9]" />
    </div>
  );
}
