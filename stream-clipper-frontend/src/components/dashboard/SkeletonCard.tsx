export function SkeletonCard() {
  return (
    <div className="relative rounded-xl overflow-hidden glass-panel aspect-[9/16] bg-black/40 border border-white/5 max-w-sm mx-auto w-full">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
      
      {/* Fake UI elements */}
      <div className="absolute bottom-4 left-4 right-4 space-y-2">
        <div className="h-8 w-8 rounded-full bg-white/10" />
        <div className="h-4 w-2/3 bg-white/10 rounded" />
        <div className="h-3 w-1/2 bg-white/10 rounded" />
      </div>
    </div>
  );
}
