import React, { useEffect, useState } from 'react';
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  COD_FEE_EGP,
  EGYPT_GOVERNORATES,
  EGYPT_PAYMENT_METHODS,
  FREE_SHIPPING_THRESHOLD_EGP,
  generateFawryCode,
  generateOrderNumber,
  PaymentMethodId,
  PROMO_CODES,
  SavedOrder,
  WALLET_PROVIDERS,
} from '../data/egyptPayments';
import { formatEgp } from '../data/products';

export type DrawerView = 'cart' | 'checkout' | 'receipt' | 'orders';

interface CartCheckoutDrawerProps {
  open: boolean;
  view: DrawerView;
  onChangeView: (view: DrawerView) => void;
  onClose: () => void;
  cart: CartItem[];
  orders: SavedOrder[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (order: SavedOrder) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  view,
  onChangeView,
  onClose,
  cart,
  orders,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Checkout fields
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [govId, setGovId] = useState(EGYPT_GOVERNORATES[0].id);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instaPayRef, setInstaPayRef] = useState('');
  const [walletProvider, setWalletProvider] = useState<string>(WALLET_PROVIDERS[0]);
  const [walletPhone, setWalletPhone] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [latestOrder, setLatestOrder] = useState<SavedOrder | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPriceEgp * item.qty, 0);
  const promoObj = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discountEgp = promoObj ? Math.round((subtotal * promoObj.discountPct) / 100) : 0;
  const afterDiscount = Math.max(0, subtotal - discountEgp);
  const gov = EGYPT_GOVERNORATES.find((g) => g.id === govId) || EGYPT_GOVERNORATES[0];
  const qualifiesFreeShip = afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP;
  const shippingEgp =
    cart.length === 0 || deliveryMode === 'pickup' || qualifiesFreeShip
      ? 0
      : gov.shippingFeeEgp;
  const codFeeEgp = cart.length > 0 && paymentMethod === 'cod' ? COD_FEE_EGP : 0;
  const grandTotal = afterDiscount + shippingEgp + codFeeEgp;
  const freeShipProgress = Math.min(
    100,
    Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD_EGP) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
    } else {
      setPromoError('كود الخصم غير صالح. جرّب BELLACORTE10');
    }
  };

  const handleCopy = (val: string) => {
    try {
      navigator.clipboard?.writeText(val);
    } catch {
      // ignore clipboard errors
    }
    setCopiedText(val);
    window.setTimeout(() => setCopiedText(null), 1600);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 2) {
      setFormError('من فضلك أدخل الاسم الكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone) && cleanPhone.length < 10) {
      setFormError('من فضلك أدخل رقم موبايل مصري صحيح (مثال: 01012345678).');
      return;
    }
    if (deliveryMode === 'delivery' && address.trim().length < 5) {
      setFormError('من فضلك أدخل عنوان التوصيل بالتفصيل.');
      return;
    }
    if (paymentMethod === 'vodafone_cash' && walletPhone.trim().length < 10) {
      setFormError('من فضلك أدخل رقم المحفظة الإلكترونية المحوّل منها.');
      return;
    }
    if (paymentMethod === 'card' && cardNumber.replace(/\s+/g, '').length < 12) {
      setFormError('من فضلك أدخل بيانات البطاقة البنكية كاملة.');
      return;
    }

    const methodObj = EGYPT_PAYMENT_METHODS.find((m) => m.id === paymentMethod)!;
    let paymentRef: string | undefined;
    if (paymentMethod === 'fawry') {
      paymentRef = generateFawryCode();
    } else if (paymentMethod === 'instapay') {
      paymentRef = instaPayRef.trim() || 'bellacorte@instapay';
    } else if (paymentMethod === 'vodafone_cash') {
      paymentRef = `${walletProvider} · ${walletPhone.trim()}`;
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      paymentRef = `بطاقة تنتهي بـ ${digits.slice(-4) || '••••'}`;
    }

    const newOrder: SavedOrder = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      customerName: customerName.trim(),
      phone: cleanPhone,
      deliveryMode,
      governorateLabel:
        deliveryMode === 'pickup' ? 'استلام من النادي — القاهرة' : gov.label,
      address:
        deliveryMode === 'pickup'
          ? 'مكتب الاستقبال الرئيسي، نادي بيلاكورتي للتنس والبادل'
          : address.trim(),
      paymentMethod,
      paymentLabel: methodObj.title,
      paymentRef,
      items: [...cart],
      subtotalEgp: subtotal,
      discountEgp,
      shippingEgp,
      codFeeEgp,
      totalEgp: grandTotal,
    };

    setLatestOrder(newOrder);
    onPlaceOrder(newOrder);
    onChangeView('receipt');
    setAppliedPromo(null);
    setPromoInput('');
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-start"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق والدفع"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Drawer Panel (anchored to left edge in RTL via justify-end, wait in RTL start is right! Using fixed left-0 slides cleanly opposite reading side) */}
      <aside className="fixed inset-y-0 left-0 w-full max-w-[490px] bg-[#f6f0e0] text-[#1b3a28] shadow-2xl flex flex-col border-r border-[#1b3a28]/20">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#1b3a28]/20">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-[#2f7a4a]" />
            <h2 className="font-ruqaa font-bold text-[28px] leading-none m-0">
              {view === 'cart' && 'سلة المشتريات'}
              {view === 'checkout' && 'إتمام الطلب والدفع'}
              {view === 'receipt' && 'تأكيد الطلب'}
              {view === 'orders' && 'طلباتي السابقة'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full border border-[#1b3a28]/25 flex items-center justify-center hover:bg-[#1b3a28] hover:text-[#f4ecd6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation sub-tabs when applicable */}
        {(view === 'cart' || view === 'orders') && (
          <div className="flex border-b border-[#1b3a28]/15 px-6 font-ui text-[13px]">
            <button
              type="button"
              onClick={() => onChangeView('cart')}
              className={`py-3 pl-5 border-b-2 transition-colors cursor-pointer ${
                view === 'cart'
                  ? 'border-[#1b3a28] text-[#1b3a28] font-semibold'
                  : 'border-transparent text-[#1b3a28]/60 hover:text-[#1b3a28]'
              }`}
            >
              السلة الحالية ({cart.reduce((s, i) => s + i.qty, 0)})
            </button>
            <button
              type="button"
              onClick={() => onChangeView('orders')}
              className={`py-3 px-5 border-b-2 transition-colors cursor-pointer ${
                view === 'orders'
                  ? 'border-[#1b3a28] text-[#1b3a28] font-semibold'
                  : 'border-transparent text-[#1b3a28]/60 hover:text-[#1b3a28]'
              }`}
            >
              الطلبات المحفوظة ({orders.length})
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto drawer-scroll px-6 py-5">
          {/* === CART VIEW === */}
          {view === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-ruqaa text-[30px] text-[#1b3a28] mb-2">
                    سلتك فارغة حالياً
                  </p>
                  <p className="font-editorial text-[18px] text-[#1b3a28]/75 mb-6">
                    تصفّح مضارب التنس والبادل والملابس وابدأ بتجهيز مباراتك القادمة.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-ui text-[14px] px-6 py-2.5 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] transition-colors cursor-pointer"
                  >
                    العودة للمتجر
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Free shipping progress */}
                  <div className="p-3.5 bg-[#ebe3cf]/70 border border-[#1b3a28]/10">
                    <p className="font-ui text-[13px] m-0 mb-2">
                      {qualifiesFreeShip ? (
                        <span className="text-[#2f7a4a] font-semibold">
                          تهانينا! طلبك مؤهل للشحن المجاني داخل مصر.
                        </span>
                      ) : (
                        <>
                          أضف{' '}
                          <strong className="tabular-nums">
                            {formatEgp(FREE_SHIPPING_THRESHOLD_EGP - afterDiscount)}
                          </strong>{' '}
                          للحصول على شحن مجاني لجميع المحافظات.
                        </>
                      )}
                    </p>
                    <div className="w-full h-1.5 bg-[#1b3a28]/15 overflow-hidden">
                      <div
                        className="h-full bg-[#2f7a4a] transition-all duration-300"
                        style={{ width: `${freeShipProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Line items */}
                  <ul className="m-0 p-0 list-none divide-y divide-[#1b3a28]/15">
                    {cart.map((item) => (
                      <li key={item.key} className="flex gap-4 py-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 object-cover bg-[#ebe3cf] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-ruqaa text-[20px] leading-tight m-0 truncate">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`إزالة ${item.name}`}
                              className="p-1 text-[#1b3a28]/50 hover:text-red-700 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="font-ui text-[12px] text-[#1b3a28]/65 mt-0.5 mb-2.5">
                            {item.variantLabel}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#1b3a28]/25 rounded-full">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="تقليل"
                                className="w-7 h-7 flex items-center justify-center hover:bg-[#1b3a28]/10 rounded-r-full cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center font-ui text-[13px] font-semibold tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="زيادة"
                                className="w-7 h-7 flex items-center justify-center hover:bg-[#1b3a28]/10 rounded-l-full cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="font-ui font-bold text-[15px] tabular-nums">
                              {formatEgp(item.unitPriceEgp * item.qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo code */}
                  <form onSubmit={handleApplyPromo} className="pt-3 border-t border-[#1b3a28]/15">
                    <label className="block font-ui text-[12px] text-[#1b3a28]/70 mb-1.5">
                      كود الخصم (جرّب BELLACORTE10)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="أدخل الكود"
                        className="flex-1 font-ui text-[13px] bg-white/70 border border-[#1b3a28]/25 rounded-full px-4 py-2 focus:outline-none focus:border-[#1b3a28]"
                        dir="ltr"
                      />
                      <button
                        type="submit"
                        className="font-ui text-[13px] px-4 py-2 rounded-full border border-[#1b3a28] hover:bg-[#1b3a28] hover:text-[#f4ecd6] transition-colors cursor-pointer"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoError && (
                      <p className="font-ui text-[12px] text-red-700 mt-1">{promoError}</p>
                    )}
                    {promoObj && (
                      <p className="font-ui text-[12px] text-[#2f7a4a] mt-1 font-medium">
                        تم تفعيل {promoObj.label} (−{formatEgp(discountEgp)})
                      </p>
                    )}
                  </form>
                </div>
              )}
            </>
          )}

          {/* === CHECKOUT VIEW === */}
          {view === 'checkout' && (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-6">
              {/* Delivery Mode */}
              <div>
                <h3 className="font-ruqaa text-[22px] m-0 mb-3">طريقة الاستلام</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('delivery')}
                    className={`flex items-center justify-center gap-2 font-ui text-[13px] py-3 px-3 border transition-colors cursor-pointer ${
                      deliveryMode === 'delivery'
                        ? 'bg-[#1b3a28] text-[#f4ecd6] border-[#1b3a28]'
                        : 'border-[#1b3a28]/25 hover:border-[#1b3a28]'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>توصيل للمنزل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('pickup')}
                    className={`flex items-center justify-center gap-2 font-ui text-[13px] py-3 px-3 border transition-colors cursor-pointer ${
                      deliveryMode === 'pickup'
                        ? 'bg-[#1b3a28] text-[#f4ecd6] border-[#1b3a28]'
                        : 'border-[#1b3a28]/25 hover:border-[#1b3a28]'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>استلام من النادي (مجاناً)</span>
                  </button>
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-3">
                <h3 className="font-ruqaa text-[22px] m-0">بيانات العميل</h3>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full font-ui text-[14px] bg-white/75 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28]"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="رقم الموبايل المصري (مثال: 01012345678)"
                  dir="ltr"
                  className="w-full font-ui text-[14px] text-right bg-white/75 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28]"
                />

                {deliveryMode === 'delivery' && (
                  <>
                    <select
                      value={govId}
                      onChange={(e) => setGovId(e.target.value)}
                      aria-label="اختر المحافظة"
                      className="w-full font-ui text-[14px] bg-white/75 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28] cursor-pointer"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.label} —{' '}
                          {qualifiesFreeShip ? 'شحن مجاني' : formatEgp(g.shippingFeeEgp)} ({g.eta})
                        </option>
                      ))}
                    </select>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="الحي / الشارع / رقم العمارة والشقة"
                      className="w-full font-ui text-[14px] bg-white/75 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28]"
                    />
                  </>
                )}
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <h3 className="font-ruqaa text-[22px] m-0">
                  اختر وسيلة الدفع (بالجنيه المصري)
                </h3>

                <div className="space-y-2.5">
                  {EGYPT_PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method.id;
                    const Icon =
                      method.id === 'card'
                        ? CreditCard
                        : method.id === 'cod'
                        ? Banknote
                        : Smartphone;
                    return (
                      <div
                        key={method.id}
                        className={`border transition-colors ${
                          active
                            ? 'border-[#1b3a28] bg-[#ebe3cf]/65'
                            : 'border-[#1b3a28]/20 bg-white/40 hover:border-[#1b3a28]/50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className="w-full p-3.5 text-right flex items-start gap-3 cursor-pointer"
                        >
                          <div
                            className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-[#1b3a28] text-[#f4ecd6]'
                                : 'bg-[#1b3a28]/10 text-[#1b3a28]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-ui text-[14px] font-semibold">
                                {method.title}
                              </span>
                              <span className="font-ui text-[11px] text-[#2f7a4a]">
                                {method.badgeText}
                              </span>
                            </div>
                            <p className="font-ui text-[12px] text-[#1b3a28]/70 m-0 mt-0.5">
                              {method.subtitle}
                            </p>
                          </div>
                        </button>

                        {/* Method-specific details */}
                        {active && method.id === 'instapay' && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#1b3a28]/10 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 bg-[#f6f0e0] px-3 py-2 border border-[#1b3a28]/15">
                              <span className="font-ui text-[13px]" dir="ltr">
                                bellacorte@instapay
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy('bellacorte@instapay')}
                                className="inline-flex items-center gap-1 font-ui text-[12px] text-[#2f7a4a] cursor-pointer"
                              >
                                {copiedText === 'bellacorte@instapay' ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>تم النسخ</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>نسخ العنوان</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <input
                              type="text"
                              value={instaPayRef}
                              onChange={(e) => setInstaPayRef(e.target.value)}
                              placeholder="اسم حسابك على إنستاباي أو رقم العملية (اختياري)"
                              className="w-full font-ui text-[13px] bg-white/80 border border-[#1b3a28]/20 px-3 py-2"
                            />
                          </div>
                        )}

                        {active && method.id === 'vodafone_cash' && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#1b3a28]/10 space-y-2.5">
                            <select
                              value={walletProvider}
                              onChange={(e) => setWalletProvider(e.target.value)}
                              className="w-full font-ui text-[13px] bg-white/80 border border-[#1b3a28]/20 px-3 py-2"
                            >
                              {WALLET_PROVIDERS.map((wp) => (
                                <option key={wp} value={wp}>
                                  {wp}
                                </option>
                              ))}
                            </select>
                            <div className="flex items-center justify-between bg-[#f6f0e0] px-3 py-2 border border-[#1b3a28]/15 font-ui text-[12px]">
                              <span>حوّل المبلغ إلى رقم النادي:</span>
                              <button
                                type="button"
                                onClick={() => handleCopy('01009988776')}
                                className="inline-flex items-center gap-1 font-semibold tabular-nums text-[#2f7a4a] cursor-pointer"
                                dir="ltr"
                              >
                                <span>0100 998 8776</span>
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                            <input
                              type="tel"
                              value={walletPhone}
                              onChange={(e) => setWalletPhone(e.target.value)}
                              placeholder="رقم المحفظة التي ستحوّل منها"
                              dir="ltr"
                              className="w-full font-ui text-[13px] text-right bg-white/80 border border-[#1b3a28]/20 px-3 py-2"
                            />
                          </div>
                        )}

                        {active && method.id === 'fawry' && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#1b3a28]/10 font-ui text-[12px] text-[#1b3a28]/80">
                            سيتم إصدار كود دفع فوري خاص بك فور تأكيد الطلب، يمكنك السداد نقداً من أي ماكينة فوري أو عبر تطبيق MyFawry خلال ٤٨ ساعة.
                          </div>
                        )}

                        {active && method.id === 'card' && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#1b3a28]/10 space-y-2.5">
                            <input
                              type="text"
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value)}
                              placeholder="الاسم كما يظهر على البطاقة"
                              className="w-full font-ui text-[13px] bg-white/80 border border-[#1b3a28]/20 px-3 py-2"
                            />
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="رقم البطاقة (ميزة / فيزا / ماستركارد)"
                              dir="ltr"
                              className="w-full font-ui text-[13px] text-right bg-white/80 border border-[#1b3a28]/20 px-3 py-2 tabular-nums"
                            />
                            <div className="grid grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="MM/YY"
                                dir="ltr"
                                className="w-full font-ui text-[13px] text-center bg-white/80 border border-[#1b3a28]/20 px-3 py-2 tabular-nums"
                              />
                              <input
                                type="text"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                placeholder="CVV"
                                dir="ltr"
                                className="w-full font-ui text-[13px] text-center bg-white/80 border border-[#1b3a28]/20 px-3 py-2 tabular-nums"
                              />
                            </div>
                          </div>
                        )}

                        {active && method.id === 'cod' && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#1b3a28]/10 font-ui text-[12px] text-[#1b3a28]/80">
                            ادفع {formatEgp(grandTotal)} عند الاستلام (تشمل رسوم تحصيل {formatEgp(COD_FEE_EGP)}). يُرجى توفر الهاتف للرد على المندوب.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <p className="font-ui text-[13px] text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 m-0">
                  {formError}
                </p>
              )}
            </form>
          )}

          {/* === RECEIPT VIEW === */}
          {view === 'receipt' && latestOrder && (
            <div className="space-y-6">
              <div className="text-center py-4">
                <CheckCircle2 className="w-12 h-12 text-[#2f7a4a] mx-auto mb-3" />
                <h3 className="font-ruqaa font-bold text-[34px] text-[#1b3a28] m-0">
                  تم استلام طلبك بنجاح
                </h3>
                <p className="font-ui text-[14px] text-[#1b3a28]/75 mt-1 tabular-nums">
                  رقم الطلب: <strong>{latestOrder.orderNumber}</strong> · {latestOrder.createdAt}
                </p>
              </div>

              {latestOrder.paymentMethod === 'fawry' && latestOrder.paymentRef && (
                <div className="p-4 bg-[#1b3a28] text-[#f4ecd6] text-center">
                  <p className="font-ui text-[12px] opacity-80 m-0 mb-1">
                    كود الدفع عبر فوري (صالح لمدة ٤٨ ساعة)
                  </p>
                  <p
                    className="font-ui font-bold text-[28px] tracking-widest m-0 tabular-nums"
                    dir="ltr"
                  >
                    {latestOrder.paymentRef}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(latestOrder.paymentRef!)}
                    className="mt-2 inline-flex items-center gap-1.5 font-ui text-[12px] underline underline-offset-4 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {copiedText === latestOrder.paymentRef ? 'تم النسخ' : 'نسخ كود فوري'}
                    </span>
                  </button>
                </div>
              )}

              <div className="border-t border-b border-[#1b3a28]/20 py-4 space-y-2 font-ui text-[13px]">
                <div className="flex justify-between gap-4">
                  <span className="text-[#1b3a28]/65">العميل:</span>
                  <span className="font-medium">{latestOrder.customerName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#1b3a28]/65">الهاتف:</span>
                  <span className="tabular-nums" dir="ltr">
                    {latestOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#1b3a28]/65">الاستلام:</span>
                  <span className="text-left">{latestOrder.governorateLabel}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#1b3a28]/65">وسيلة الدفع:</span>
                  <span>{latestOrder.paymentLabel}</span>
                </div>
              </div>

              <ul className="m-0 p-0 list-none space-y-2.5 font-ui text-[13px]">
                {latestOrder.items.map((item) => (
                  <li key={item.key} className="flex justify-between gap-3">
                    <span>
                      {item.name} × {item.qty}
                      <span className="block text-[11px] text-[#1b3a28]/60">
                        {item.variantLabel}
                      </span>
                    </span>
                    <span className="tabular-nums font-medium shrink-0">
                      {formatEgp(item.unitPriceEgp * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-[#1b3a28]/20 pt-3 flex justify-between font-ui text-[18px] font-bold">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatEgp(latestOrder.totalEgp)}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 font-ui text-[13px] py-2.5 px-4 rounded-full border border-[#1b3a28] hover:bg-[#1b3a28]/8 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة الإيصال</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="font-ui text-[13px] py-2.5 px-4 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] cursor-pointer"
                >
                  العودة للموقع
                </button>
              </div>
            </div>
          )}

          {/* === SAVED ORDERS HISTORY VIEW === */}
          {view === 'orders' && (
            <>
              {orders.length === 0 ? (
                <div className="py-16 text-center font-editorial text-[18px] text-[#1b3a28]/70">
                  لا توجد طلبات محفوظة على هذا الجهاز حتى الآن.
                </div>
              ) : (
                <ul className="m-0 p-0 list-none space-y-4">
                  {orders.map((ord) => (
                    <li
                      key={ord.orderNumber}
                      className="p-4 bg-white/55 border border-[#1b3a28]/15 space-y-2 font-ui text-[13px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="tabular-nums">{ord.orderNumber}</strong>
                        <span className="text-[12px] text-[#1b3a28]/60">{ord.createdAt}</span>
                      </div>
                      <p className="m-0 text-[#1b3a28]/80">
                        {ord.paymentLabel} · {ord.governorateLabel}
                      </p>
                      <div className="pt-2 border-t border-[#1b3a28]/10 flex items-center justify-between">
                        <span className="text-[12px] text-[#1b3a28]/65">
                          {ord.items.reduce((s, i) => s + i.qty, 0)} منتجات
                        </span>
                        <strong className="tabular-nums text-[15px] text-[#2f7a4a]">
                          {formatEgp(ord.totalEgp)}
                        </strong>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Sticky Footer Totals & CTA */}
        {(view === 'cart' && cart.length > 0) || view === 'checkout' ? (
          <div className="border-t border-[#1b3a28]/20 bg-[#f6f0e0] px-6 py-5 space-y-2.5 font-ui">
            <div className="flex justify-between text-[13px] text-[#1b3a28]/75">
              <span>المجموع الفرعي</span>
              <span className="tabular-nums">{formatEgp(subtotal)}</span>
            </div>
            {discountEgp > 0 && (
              <div className="flex justify-between text-[13px] text-[#2f7a4a]">
                <span>الخصم</span>
                <span className="tabular-nums">−{formatEgp(discountEgp)}</span>
              </div>
            )}
            <div className="flex justify-between text-[13px] text-[#1b3a28]/75">
              <span>الشحن ({deliveryMode === 'pickup' ? 'من النادي' : gov.label})</span>
              <span className="tabular-nums">
                {shippingEgp === 0 ? 'مجاني' : formatEgp(shippingEgp)}
              </span>
            </div>
            {codFeeEgp > 0 && (
              <div className="flex justify-between text-[13px] text-[#1b3a28]/75">
                <span>رسوم الدفع عند الاستلام</span>
                <span className="tabular-nums">{formatEgp(codFeeEgp)}</span>
              </div>
            )}
            <div className="flex justify-between text-[18px] font-bold pt-2 border-t border-[#1b3a28]/15">
              <span>الإجمالي</span>
              <span className="tabular-nums">{formatEgp(grandTotal)}</span>
            </div>

            {view === 'cart' ? (
              <button
                type="button"
                onClick={() => onChangeView('checkout')}
                className="w-full mt-2 py-3.5 px-6 rounded-full bg-[#1b3a28] text-[#f4ecd6] text-[15px] font-semibold hover:bg-[#24492f] transition-colors cursor-pointer"
              >
                متابعة لإتمام الطلب
              </button>
            ) : (
              <div className="grid grid-cols-[auto_1fr] gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => onChangeView('cart')}
                  className="py-3.5 px-5 rounded-full border border-[#1b3a28]/40 text-[14px] hover:bg-[#1b3a28]/8 cursor-pointer"
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="py-3.5 px-6 rounded-full bg-[#1b3a28] text-[#f4ecd6] text-[15px] font-semibold hover:bg-[#24492f] transition-colors cursor-pointer"
                >
                  تأكيد الطلب ({formatEgp(grandTotal)})
                </button>
              </div>
            )}
          </div>
        ) : null}
      </aside>
    </div>
  );
};
