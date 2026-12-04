import { useState } from 'react';
import { ProductFallbackGraphic } from './BrandGraphics.jsx';

export default function ProductImage({ src, alt = 'Product', code = 'SKU', size = 48, className = '', fill = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`overflow-hidden ${className}`}
        style={fill ? { width: '100%', height: '100%' } : { width: size, height: size, borderRadius: 12, flexShrink: 0 }}
      >
        <ProductFallbackGraphic label={code || 'SKU'} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      style={
        fill
          ? { width: '100%', height: '100%', objectFit: 'cover' }
          : { width: size, height: size, objectFit: 'cover', borderRadius: 12, flexShrink: 0 }
      }
    />
  );
}
