import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatEgp, Product } from '../data/products';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variantId: string, qty: number) => void;
  onBuyNow: (product: Product, variantId: string, qty: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  const [variantId, setVariantId] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setVariantId(product.variants[0].id);
      setQty(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === variantId) || product.variants[0];
  const unitPrice = product.priceEgp + (activeVariant.priceDeltaEgp || 0);
  const totalPrice = unitPrice * qty;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative bg-[#f6f0e0] text-[#1b3a28] w-full max-w-[960px] max-h-[90vh] overflow-y-auto drawer-scroll grid grid-cols-1 md:grid-cols-[1.05fr_1fr] border border-[#1b3a28]/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-[#f6f0e0]/90 border border-[#1b3a28]/25 flex items-center justify-center hover:bg-[#1b3a28] hover:text-[#f4ecd6] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Studio Image */}
        <div className="relative bg-[#ebe3cf] min-h-[280px] md:min-h-[480px] overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={product.imageStyle}
          />
          {product.tag && (
            <span className="absolute top-4 right-4 font-ui text-[12px] bg-[#1b3a28] text-[#f4ecd6] px-3 py-1">
              {product.tag}
            </span>
          )}
        </div>

        {/* Details & Contiguous Purchase Module */}
        <div className="p-6 md:p-9 flex flex-col justify-between gap-6">
          <div>
            <p className="font-ui text-[12px] text-[#2f7a4a]">
              {product.categoryLabel} · متوفر في المخزون ({product.stock})
            </p>
            <h3 className="font-ruqaa font-bold text-[clamp(28px,3.2vw,42px)] leading-[1.2] text-[#1b3a28] mt-1.5 mb-2">
              {product.name}
            </h3>

            <div className="flex items-baseline gap-3 mt-2">
              <span className="font-ui font-bold text-[26px] text-[#1b3a28] tabular-nums">
                {formatEgp(unitPrice)}
              </span>
              {product.compareAtEgp && (
                <span className="font-ui text-[15px] text-[#1b3a28]/50 line-through tabular-nums">
                  {formatEgp(product.compareAtEgp)}
                </span>
              )}
            </div>

            <p className="font-editorial text-[18px] leading-[1.6] text-[#1b3a28]/85 mt-4">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mt-6">
              <p className="font-ui text-[13px] font-semibold text-[#1b3a28] mb-2.5">
                اختر المقاس أو المواصفة:
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = v.id === activeVariant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={`inline-flex items-center gap-2 font-ui text-[13px] px-4 py-2 rounded-full border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1b3a28] text-[#f4ecd6] border-[#1b3a28]'
                          : 'border-[#1b3a28]/30 text-[#1b3a28] hover:border-[#1b3a28]'
                      }`}
                    >
                      {v.swatch && (
                        <span
                          className="w-3 h-3 rounded-full border border-white/50"
                          style={{ backgroundColor: v.swatch }}
                        />
                      )}
                      <span>{v.label}</span>
                      {v.priceDeltaEgp ? (
                        <span className="opacity-75 text-[11px] tabular-nums">
                          (+{formatEgp(v.priceDeltaEgp)})
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technical Specs Hairline Table */}
            <div className="mt-6 border-t border-[#1b3a28]/15 pt-4">
              <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-2.5">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#1b3a28]/10"
                  >
                    <dt className="font-ui text-[12px] text-[#1b3a28]/65">
                      {spec.label}
                    </dt>
                    <dd className="font-ui text-[13px] font-medium text-[#1b3a28] m-0">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="pt-4 border-t border-[#1b3a28]/15 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <span className="font-ui text-[13px] text-[#1b3a28]/80">الكمية:</span>
              <div className="inline-flex items-center border border-[#1b3a28]/30 rounded-full">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="w-9 h-9 flex items-center justify-center hover:bg-[#1b3a28]/10 rounded-r-full cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-ui font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="زيادة الكمية"
                  className="w-9 h-9 flex items-center justify-center hover:bg-[#1b3a28]/10 rounded-l-full cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="font-ui font-bold text-[16px] tabular-nums">
                {formatEgp(totalPrice)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, activeVariant.id, qty);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-2 font-ui text-[14px] font-medium py-3 px-5 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>أضف للسلة</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onBuyNow(product, activeVariant.id, qty);
                  onClose();
                }}
                className="font-ui text-[14px] font-medium py-3 px-5 rounded-full border border-[#1b3a28] text-[#1b3a28] hover:bg-[#1b3a28]/8 transition-colors cursor-pointer"
              >
                اشتري الآن
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
