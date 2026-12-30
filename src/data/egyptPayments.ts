export interface Governorate {
  id: string;
  label: string;
  shippingFeeEgp: number;
  eta: string;
}

export const FREE_SHIPPING_THRESHOLD_EGP = 5000;
export const COD_FEE_EGP = 25;

export const EGYPT_GOVERNORATES: Governorate[] = [
  { id: 'cairo', label: 'القاهرة', shippingFeeEgp: 65, eta: 'خلال ٢٤–٤٨ ساعة' },
  { id: 'giza', label: 'الجيزة', shippingFeeEgp: 65, eta: 'خلال ٢٤–٤٨ ساعة' },
  { id: 'alex', label: 'الإسكندرية', shippingFeeEgp: 80, eta: 'خلال ٢–٣ أيام عمل' },
  { id: 'delta', label: 'الدلتا والقناة', shippingFeeEgp: 90, eta: 'خلال ٣ أيام عمل' },
  { id: 'upper', label: 'صعيد مصر', shippingFeeEgp: 115, eta: 'خلال ٣–٤ أيام عمل' },
  { id: 'redsea', label: 'البحر الأحمر وجنوب سيناء', shippingFeeEgp: 135, eta: 'خلال ٣–٥ أيام عمل' },
];

export type PaymentMethodId =
  | 'instapay'
  | 'vodafone_cash'
  | 'fawry'
  | 'card'
  | 'cod';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  badgeText: string;
}

export const EGYPT_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'instapay',
    title: 'إنستاباي (InstaPay)',
    subtitle: 'تحويل بنكي فوري بالجنيه المصري بدون رسوم إضافية',
    badgeText: 'فوري',
  },
  {
    id: 'vodafone_cash',
    title: 'المحافظ الإلكترونية (فودافون كاش)',
    subtitle: 'فودافون كاش، أورانج كاش، إي آند كاش، أو WE Pay',
    badgeText: 'محفظة مصرية',
  },
  {
    id: 'fawry',
    title: 'فوري (Fawry Pay)',
    subtitle: 'احصل على كود دفع صالح لمدة ٤٨ ساعة في أي فرع أو تطبيق',
    badgeText: 'كود دفع',
  },
  {
    id: 'card',
    title: 'بطاقة بنكية (ميزة / فيزا / ماستركارد)',
    subtitle: 'دفع إلكتروني مشفّر يدعم جميع البطاقات المحلية والدولية',
    badgeText: 'ميزة · فيزا',
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'ادفع نقداً أو بالبطاقة للمندوب عند استلام طلبك (+٢٥ ج.م)',
    badgeText: 'نقدي',
  },
];

export const WALLET_PROVIDERS = [
  'فودافون كاش',
  'أورانج كاش',
  'إي آند كاش (اتصالات)',
  'WE Pay',
] as const;

export const PROMO_CODES: Record<string, { discountPct: number; label: string }> = {
  BELLACORTE10: { discountPct: 10, label: 'خصم أعضاء النادي ١٠٪' },
  CLUB15: { discountPct: 15, label: 'خصم الافتتاح ١٥٪' },
};

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPriceEgp: number;
  image: string;
  qty: number;
}

export interface SavedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  deliveryMode: 'delivery' | 'pickup';
  governorateLabel: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  paymentRef?: string;
  items: CartItem[];
  subtotalEgp: number;
  discountEgp: number;
  shippingEgp: number;
  codFeeEgp: number;
  totalEgp: number;
}

export const generateFawryCode = (): string => {
  const part = () => Math.floor(100 + Math.random() * 900);
  return `${part()}-${part()}-${part()}`;
};

export const generateOrderNumber = (): string => {
  return `BC-${Math.floor(10000 + Math.random() * 90000)}`;
};
