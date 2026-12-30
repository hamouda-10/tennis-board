import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  History,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  formatEgp,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  SHOP_PRODUCTS,
} from '../data/products';

interface ShopSectionProps {
  onAddToCart: (product: Product, variantId: string, qty?: number) => void;
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  ordersCount: number;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export const ShopSection: React.FC<ShopSectionProps> = ({
  onAddToCart,
  onSelectProduct,
  onOpenCart,
  onOpenOrders,
  ordersCount,
}) => {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SHOP_PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.priceEgp - b.priceEgp);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.priceEgp - a.priceEgp);
    else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [category, query, sort]);

  const compareProducts = useMemo(
    () => SHOP_PRODUCTS.filter((p) => compareIds.includes(p.id)),
    [compareIds]
  );

  const handleQuickAdd = (product: Product) => {
    const variantId = selectedVariants[product.id] || product.variants[0].id;
    onAddToCart(product, variantId, 1);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <section
      id="shop"
      data-nav-tone="paper"
      className="bg-[#f6f0e0] text-[#1b3a28] pt-[clamp(72px,11vh,120px)] pb-[clamp(80px,13vh,140px)] px-[4.6vw] md:px-[3vw] border-t border-[#1b3a28]/15"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1b3a28]/20">
        <div>
          <p className="font-ui text-[13px] text-[#2f7a4a] mb-2">
            أسعار بالجنيه المصري · شحن لجميع المحافظات · دفع محلي آمن
          </p>
          <h2
            className="font-ruqaa font-bold m-0 text-[#1b3a28] leading-[1.06]"
            style={{ fontSize: 'clamp(42px, 5.6vw, 84px)' }}
          >
            متجر <span className="text-[#2f7a4a]">بيلاكورتي</span>
          </h2>
          <p className="font-editorial text-[clamp(17px,1.35vw,21px)] text-[#1b3a28]/82 mt-3 max-w-[54ch]">
            تشكيلة منتقاة من مضارب التنس والبادل، الكرات المعتمدة، ملابس القطن المصري، وحقائب الملاعب مع إمكانية مقارنة الموديلات واختيار المقاس المناسب قبل الشراء.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {ordersCount > 0 && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex items-center gap-2 font-ui text-[14px] px-4 py-2.5 rounded-full border border-[#1b3a28]/35 text-[#1b3a28] hover:bg-[#1b3a28]/8 transition-colors cursor-pointer whitespace-nowrap"
            >
              <History className="w-4 h-4" />
              <span>طلباتي ({ordersCount})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 font-ui text-[14px] px-5 py-2.5 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>عرض السلة وإتمام الدفع</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs + Search + Sort Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-6 border-b border-[#1b3a28]/15">
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
          role="tablist"
          aria-label="تصنيفات المتجر"
        >
          {PRODUCT_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            const count =
              cat.id === 'all'
                ? SHOP_PRODUCTS.length
                : SHOP_PRODUCTS.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`font-ui text-[14px] px-4 py-2 rounded-full border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1b3a28] text-[#f4ecd6] border-[#1b3a28]'
                    : 'bg-transparent text-[#1b3a28] border-[#1b3a28]/25 hover:border-[#1b3a28]/70'
                }`}
              >
                {cat.label}{' '}
                <span className="tabular-nums opacity-70 text-[12px]">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-[240px]">
            <Search
              className="w-4 h-4 text-[#1b3a28]/55 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مضرب، حذاء، بولو..."
              aria-label="البحث في المتجر"
              className="w-full font-ui text-[14px] bg-[#f4ecd6]/70 border border-[#1b3a28]/25 rounded-full pr-10 pl-4 py-2 text-[#1b3a28] placeholder:text-[#1b3a28]/45 focus:outline-none focus:border-[#1b3a28]"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            aria-label="ترتيب المنتجات"
            className="font-ui text-[14px] bg-[#f4ecd6]/70 border border-[#1b3a28]/25 rounded-full px-4 py-2 text-[#1b3a28] focus:outline-none focus:border-[#1b3a28] cursor-pointer"
          >
            <option value="featured">الأكثر مبيعاً</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-ruqaa text-[32px] text-[#1b3a28] mb-2">
            لا توجد منتجات مطابقة
          </p>
          <p className="font-ui text-[15px] text-[#1b3a28]/70 mb-6">
            جرّب تغيير كلمة البحث أو اختيار تصنيف آخر.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="font-ui text-[14px] px-6 py-2.5 rounded-full border border-[#1b3a28] hover:bg-[#1b3a28] hover:text-[#f4ecd6] transition-colors cursor-pointer"
          >
            عرض جميع المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11 mt-10">
          {filteredProducts.map((product) => {
            const activeVariantId =
              selectedVariants[product.id] || product.variants[0].id;
            const activeVariant =
              product.variants.find((v) => v.id === activeVariantId) ||
              product.variants[0];
            const finalPrice =
              product.priceEgp + (activeVariant.priceDeltaEgp || 0);
            const isAdded = justAddedId === product.id;
            const isCompared = compareIds.includes(product.id);

            return (
              <article
                key={product.id}
                className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  {/* 4:3 Studio Photo Container */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative block w-full aspect-[4/3] overflow-hidden bg-[#ebe3cf] border border-[#1b3a28]/10 cursor-pointer text-right"
                    aria-label={`عرض تفاصيل ${product.name}`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      style={product.imageStyle}
                    />
                    {product.tag && (
                      <span className="absolute top-3 right-3 font-ui text-[12px] bg-[#1b3a28]/90 text-[#f4ecd6] px-3 py-1">
                        {product.tag}
                      </span>
                    )}
                  </button>

                  {/* Quiet Metadata + Title */}
                  <div className="pt-4">
                    <div className="flex items-center justify-between gap-2 font-ui text-[12px] text-[#1b3a28]/65">
                      <span>{product.categoryLabel}</span>
                      <button
                        type="button"
                        onClick={() => toggleCompare(product.id)}
                        className={`inline-flex items-center gap-1 underline-offset-4 cursor-pointer transition-colors ${
                          isCompared
                            ? 'text-[#2f7a4a] font-semibold underline'
                            : 'hover:text-[#1b3a28] hover:underline'
                        }`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>{isCompared ? 'ضمن المقارنة' : 'مقارنة'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="block w-full text-right mt-1.5 cursor-pointer"
                    >
                      <h3 className="font-ruqaa font-bold text-[24px] leading-[1.25] text-[#1b3a28] group-hover:text-[#2f7a4a] transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    <p className="font-editorial text-[16px] text-[#1b3a28]/75 mt-1">
                      {product.subtitle}
                    </p>

                    {/* Variant Selector Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      {product.variants.slice(0, 4).map((v) => {
                        const isActive = v.id === activeVariant.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() =>
                              setSelectedVariants((prev) => ({
                                ...prev,
                                [product.id]: v.id,
                              }))
                            }
                            className={`inline-flex items-center gap-1.5 font-ui text-[12px] px-2.5 py-1 border rounded-full transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#1b3a28] text-[#f4ecd6] border-[#1b3a28]'
                                : 'border-[#1b3a28]/25 text-[#1b3a28]/85 hover:border-[#1b3a28]'
                            }`}
                          >
                            {v.swatch && (
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white/40 inline-block"
                                style={{ backgroundColor: v.swatch }}
                              />
                            )}
                            <span>{v.label}</span>
                          </button>
                        );
                      })}
                      {product.variants.length > 4 && (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="font-ui text-[12px] text-[#2f7a4a] underline underline-offset-2 px-1 cursor-pointer"
                        >
                          +{product.variants.length - 4} مقاسات
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Price Baseline & Quick Add CTA */}
                <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#1b3a28]/15">
                  <div className="flex flex-col">
                    <span className="font-ui font-bold text-[19px] text-[#1b3a28] tabular-nums leading-tight">
                      {formatEgp(finalPrice)}
                    </span>
                    {product.compareAtEgp && (
                      <span className="font-ui text-[12px] text-[#1b3a28]/50 line-through tabular-nums">
                        {formatEgp(product.compareAtEgp)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    className={`inline-flex items-center gap-1.5 font-ui text-[13px] px-4 py-2 rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                      isAdded
                        ? 'bg-[#2f7a4a] border-[#2f7a4a] text-[#f4ecd6]'
                        : 'bg-transparent border-[#1b3a28] text-[#1b3a28] hover:bg-[#1b3a28] hover:text-[#f4ecd6]'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>تمت الإضافة</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>أضف للسلة</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Local Payment Methods Trust Strip (Clean Unboxed Typography) */}
      <div className="mt-16 pt-8 border-t border-[#1b3a28]/20 flex flex-col md:flex-row md:items-center justify-between gap-4 font-ui text-[14px] text-[#1b3a28]/80">
        <div>
          <strong className="font-semibold text-[#1b3a28]">
            خيارات دفع مصرية مرنة:
          </strong>{' '}
          <span>إنستاباي</span>
          <span className="mx-2 opacity-40">·</span>
          <span>فودافون كاش والمحافظ الإلكترونية</span>
          <span className="mx-2 opacity-40">·</span>
          <span>فوري</span>
          <span className="mx-2 opacity-40">·</span>
          <span>ميزة / فيزا / ماستركارد</span>
          <span className="mx-2 opacity-40">·</span>
          <span>الدفع عند الاستلام</span>
        </div>
        <div className="text-[#2f7a4a] font-medium whitespace-nowrap">
          شحن مجاني فوق ٥,٠٠٠ ج.م · كود خصم الأعضاء: BELLACORTE10
        </div>
      </div>

      {/* Floating Comparison Bar (when 1+ products selected) */}
      {compareProducts.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[94vw] bg-[#1b3a28] text-[#f4ecd6] px-5 py-3 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.3)] flex items-center gap-4 border border-[#f4ecd6]/20">
          <span className="font-ui text-[13px] whitespace-nowrap">
            مقارنة ({compareProducts.length}/3):
          </span>
          <div className="hidden sm:flex items-center gap-2 text-[13px] font-editorial">
            {compareProducts.map((p) => (
              <span key={p.id} className="truncate max-w-[140px] opacity-90">
                {p.name}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="font-ui text-[13px] px-4 py-1.5 rounded-full bg-[#f4ecd6] text-[#1b3a28] font-medium hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
          >
            عرض المقارنة
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="مسح المقارنة"
            className="p-1 opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Comparison Modal */}
      {showCompareModal && compareProducts.length > 0 && (
        <div
          className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowCompareModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="مقارنة المنتجات"
        >
          <div
            className="bg-[#f6f0e0] text-[#1b3a28] w-full max-w-[920px] max-h-[86vh] overflow-y-auto drawer-scroll p-6 md:p-8 border border-[#1b3a28]/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#1b3a28]/20">
              <h3 className="font-ruqaa font-bold text-[32px] m-0">
                مقارنة الموديلات جنباً إلى جنب
              </h3>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label="إغلاق"
                className="p-2 rounded-full border border-[#1b3a28]/25 hover:bg-[#1b3a28] hover:text-[#f4ecd6] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto mt-6">
              <table className="w-full text-right border-collapse min-w-[540px]">
                <thead>
                  <tr>
                    <th className="py-3 pl-4 font-ui text-[13px] text-[#1b3a28]/60 border-b border-[#1b3a28]/15 w-[140px]">
                      المواصفة
                    </th>
                    {compareProducts.map((p) => (
                      <th
                        key={p.id}
                        className="py-3 px-3 border-b border-[#1b3a28]/15 align-top"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[4/3] object-cover mb-3"
                          style={p.imageStyle}
                        />
                        <div className="font-ruqaa text-[20px] leading-tight">
                          {p.name}
                        </div>
                        <div className="font-ui text-[16px] font-bold text-[#2f7a4a] mt-1 tabular-nums">
                          {formatEgp(p.priceEgp)}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-3 pl-4 font-ui text-[13px] text-[#1b3a28]/70 border-b border-[#1b3a28]/10">
                      الفئة
                    </td>
                    {compareProducts.map((p) => (
                      <td
                        key={p.id}
                        className="py-3 px-3 font-editorial text-[16px] border-b border-[#1b3a28]/10"
                      >
                        {p.categoryLabel}
                      </td>
                    ))}
                  </tr>
                  {[0, 1, 2, 3].map((specIdx) => (
                    <tr key={specIdx}>
                      <td className="py-3 pl-4 font-ui text-[13px] text-[#1b3a28]/70 border-b border-[#1b3a28]/10">
                        {compareProducts[0]?.specs[specIdx]?.label || 'مواصفة إضافية'}
                      </td>
                      {compareProducts.map((p) => (
                        <td
                          key={p.id}
                          className="py-3 px-3 font-ui text-[14px] border-b border-[#1b3a28]/10"
                        >
                          {p.specs[specIdx]
                            ? `${p.specs[specIdx].value}`
                            : '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-4 pl-4" />
                    {compareProducts.map((p) => (
                      <td key={p.id} className="py-4 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            handleQuickAdd(p);
                            setShowCompareModal(false);
                          }}
                          className="w-full font-ui text-[13px] py-2.5 px-4 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] transition-colors cursor-pointer"
                        >
                          أضف للسلة
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
