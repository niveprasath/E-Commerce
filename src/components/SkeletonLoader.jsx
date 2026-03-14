export function ProductCardSkeleton() {
  return (
    <div className="product-card">
      <div className="skeleton-shimmer" style={{ aspectRatio: '1/1' }} />
      <div className="p-3 space-y-2">
        <div className="h-2.5 w-1/3 skeleton-shimmer rounded" />
        <div className="h-3.5 w-4/5 skeleton-shimmer rounded" />
        <div className="h-3 w-3/5 skeleton-shimmer rounded" />
        <div className="h-5 w-1/2 skeleton-shimmer rounded" />
      </div>
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-full skeleton-shimmer rounded-xl" style={{ aspectRatio: '1/1' }} />
      <div className="h-3 w-14 skeleton-shimmer rounded" />
    </div>
  );
}

export function BannerSkeleton() {
  return <div className="h-44 rounded-2xl skeleton-shimmer" />;
}
