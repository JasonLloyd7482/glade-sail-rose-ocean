import { useState, type ReactNode } from "react";

export function Asset3D({
  src,
  alt,
  className,
  asset,
  fallback = null,
}: {
  src: string;
  alt: string;
  className?: string;
  asset: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      data-asset-3d={asset}
      onError={() => setFailed(true)}
    />
  );
}
