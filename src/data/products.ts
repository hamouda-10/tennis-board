import { SHOP_IMAGES } from './assets';

export type ProductCategory =
  | 'all'
  | 'tennis-rackets'
  | 'padel-rackets'
  | 'balls'
  | 'apparel'
  | 'gear';

export interface ProductVariant {
  id: string;
  label: string;
  swatch?: string;
  priceDeltaEgp?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  name: string;
  subtitle: string;
  priceEgp: number;
  compareAtEgp?: number;
  image: string;
  imageStyle?: {
    filter?: string;
    objectPosition?: string;
    transform?: string;
  };
  tag?: string;
  stock: number;
  featured?: boolean;
  description: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
}

export const PRODUCT_CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'tennis-rackets', label: 'مضارب التنس' },
  { id: 'padel-rackets', label: 'مضارب البادل' },
  { id: 'balls', label: 'الكرات والعلب' },
  { id: 'apparel', label: 'ملابس النادي' },
  { id: 'gear', label: 'الأحذية والحقائب' },
];

export const SHOP_PRODUCTS: Product[] = [
  // === مضارب التنس (4 موديلات متنوعة) ===
  {
    id: 'tr-heritage-305',
    category: 'tennis-rackets',
    categoryLabel: 'مضارب التنس',
    name: 'بيلاكورتي هيريتاج برو ٣٠٥',
    subtitle: 'جرافيت كلاسيكي · مقبض جلد طبيعي',
    priceEgp: 8950,
    compareAtEgp: 9800,
    image: SHOP_IMAGES.tennisRacket,
    tag: 'الأكثر مبيعاً',
    stock: 9,
    featured: true,
    description:
      'مضرب البطولات الرئيسي في النادي، يجمع بين ثبات الإطار الأخضر المطفي وإحساس الأوتار الدقيقة لمنحك تحكماً استثنائياً في الإرسال والضربات الخلفية.',
    variants: [
      { id: 'g2', label: 'مقبض G2 (4¼")' },
      { id: 'g3', label: 'مقبض G3 (4⅜")' },
      { id: 'g4', label: 'مقبض G4 (4½")', priceDeltaEgp: 250 },
    ],
    specs: [
      { label: 'الوزن (بدون أوتار)', value: '٣٠٥ جم' },
      { label: 'مساحة الرأس', value: '٩٨ بوصة²' },
      { label: 'نمط الأوتار', value: '16 × 19' },
      { label: 'التوازن', value: '٣١٥ مم' },
    ],
  },
  {
    id: 'tr-classic-290',
    category: 'tennis-rackets',
    categoryLabel: 'مضارب التنس',
    name: 'كلاسيك كنترول ٢٩٠',
    subtitle: 'متوازن · مثالي للعب المتوسط والمتقدم',
    priceEgp: 7200,
    image: SHOP_IMAGES.tennisRacket,
    imageStyle: {
      filter: 'brightness(1.04) saturate(0.88) hue-rotate(8deg)',
      objectPosition: '58% 48%',
      transform: 'scale(1.06)',
    },
    stock: 14,
    description:
      'نسخة أخف وزناً تمنحك سرعة دوران عالية وسهولة في المناورة على الشبكة مع امتصاص ممتاز للاهتزازات في المباريات الطويلة.',
    variants: [
      { id: 'g1', label: 'مقبض G1 (4⅛")' },
      { id: 'g2', label: 'مقبض G2 (4¼")' },
      { id: 'g3', label: 'مقبض G3 (4⅜")' },
    ],
    specs: [
      { label: 'الوزن (بدون أوتار)', value: '٢٩٠ جم' },
      { label: 'مساحة الرأس', value: '١٠٠ بوصة²' },
      { label: 'نمط الأوتار', value: '16 × 19' },
      { label: 'التوازن', value: '٣٢٠ مم' },
    ],
  },
  {
    id: 'tr-terrace-300',
    category: 'tennis-rackets',
    categoryLabel: 'مضارب التنس',
    name: 'تيراس باور ٣٠٠',
    subtitle: 'قوة هجومية · دوران إضافي للكرة',
    priceEgp: 7900,
    compareAtEgp: 8600,
    image: SHOP_IMAGES.tennisRacket,
    imageStyle: {
      filter: 'contrast(1.06) brightness(0.95) saturate(1.1) hue-rotate(-14deg)',
      objectPosition: '42% 52%',
    },
    tag: 'إصدار خاص',
    stock: 6,
    description:
      'إطار هوائي يمنح سرعة فائقة لرأس المضرب وتوليد أقصى قوة دوران في الضربات الأمامية، مناسب للاعبين أصحاب الإيقاع الهجومي.',
    variants: [
      { id: 'g2', label: 'مقبض G2 (4¼")' },
      { id: 'g3', label: 'مقبض G3 (4⅜")' },
    ],
    specs: [
      { label: 'الوزن (بدون أوتار)', value: '٣٠٠ جم' },
      { label: 'مساحة الرأس', value: '١٠٠ بوصة²' },
      { label: 'نمط الأوتار', value: '16 × 18' },
      { label: 'التوازن', value: '٣٢٥ مم' },
    ],
  },
  {
    id: 'tr-junior-260',
    category: 'tennis-rackets',
    categoryLabel: 'مضارب التنس',
    name: 'أكاديمية الناشئين ٢٦٠',
    subtitle: 'خفيف الوزن · للمبتدئين والناشئين',
    priceEgp: 4450,
    image: SHOP_IMAGES.tennisRacket,
    imageStyle: {
      filter: 'brightness(1.08) contrast(0.95) sepia(0.08)',
      objectPosition: '50% 44%',
      transform: 'scale(1.03)',
    },
    stock: 18,
    description:
      'مصمم خصيصاً لطلاب أكاديمية بيلاكورتي واللاعبين الجدد لتسهيل تعلم التقنية السليمة دون إجهاد المعصم أو الذراع.',
    variants: [
      { id: '25in', label: 'طول ٢٥ بوصة (9-11 سنة)' },
      { id: '26in', label: 'طول ٢٦ بوصة (11-13 سنة)', priceDeltaEgp: 200 },
      { id: '27in', label: 'طول ٢٧ بوصة (كبار مبتدئ)', priceDeltaEgp: 400 },
    ],
    specs: [
      { label: 'الوزن (بدون أوتار)', value: '٢٦٠ جم' },
      { label: 'مساحة الرأس', value: '١٠٢ بوصة²' },
      { label: 'نمط الأوتار', value: '16 × 19' },
      { label: 'الخامة', value: 'جرافيت مركّب' },
    ],
  },

  // === مضارب البادل (4 موديلات متنوعة) ===
  {
    id: 'pr-carbon-diamond',
    category: 'padel-rackets',
    categoryLabel: 'مضارب البادل',
    name: 'بادل كاربون دايموند ٣٧٠',
    subtitle: 'كربون 18K · ضربات ساحقة هجومية',
    priceEgp: 9600,
    compareAtEgp: 10900,
    image: SHOP_IMAGES.padelRacket,
    tag: 'فئة البطولات',
    stock: 7,
    featured: true,
    description:
      'سطح خشن من ألياف الكربون 18K لزيادة دوران الكرة مع قلب EVA عالي الكثافة يضمن انفجار الكرة في السماش والفايبر.',
    variants: [
      { id: 'green', label: 'أخضر غابي × أزرق', swatch: '#1b3a28' },
      { id: 'slate', label: 'كربون مطفي × كريمي', swatch: '#2b322e' },
    ],
    specs: [
      { label: 'الوزن', value: '٣٦٥–٣٧٥ جم' },
      { label: 'الشكل', value: 'ماسي (Diamond)' },
      { label: 'السطح', value: 'كربون 18K خشن' },
      { label: 'السُمك', value: '٣٨ مم' },
    ],
  },
  {
    id: 'pr-teardrop-balance',
    category: 'padel-rackets',
    categoryLabel: 'مضارب البادل',
    name: 'تيادروب بالانس ٣٦٠',
    subtitle: 'كربون 12K · توازن مثالي هجوم ودفاع',
    priceEgp: 7450,
    image: SHOP_IMAGES.padelRacket,
    imageStyle: {
      filter: 'brightness(1.06) saturate(0.92) hue-rotate(12deg)',
      objectPosition: '45% 50%',
      transform: 'scale(1.06)',
    },
    stock: 12,
    description:
      'المضرب الأكثر تنوعاً على ملاعب الزجاج، يجمع بين نقطة ضرب واسعة في الدفاع واستجابة سريعة عند التقدم للشبكة.',
    variants: [
      { id: 'navy', label: 'أزرق ملاعب × أخضر', swatch: '#2b5c8a' },
      { id: 'forest', label: 'أخضر بيلاكورتي', swatch: '#24492f' },
    ],
    specs: [
      { label: 'الوزن', value: '٣٥٥–٣٦٥ جم' },
      { label: 'الشكل', value: 'دمعة (Teardrop)' },
      { label: 'السطح', value: 'كربون 12K' },
      { label: 'القلب', value: 'EVA Soft' },
    ],
  },
  {
    id: 'pr-round-classic',
    category: 'padel-rackets',
    categoryLabel: 'مضارب البادل',
    name: 'راوند كلاسيك ٣٥٥',
    subtitle: 'تحكم فائق · منطقة ضرب عريضة',
    priceEgp: 5600,
    image: SHOP_IMAGES.padelRacket,
    imageStyle: {
      filter: 'brightness(1.1) sepia(0.1) contrast(0.96)',
      objectPosition: '56% 52%',
    },
    stock: 15,
    description:
      'خيار ممتاز للتحكم الكامل في اللوب والكرات المنخفضة بالقرب من الزجاج، يمنح ثقة كبيرة في التبادلات الطويلة.',
    variants: [
      { id: 'soft', label: 'قبضة مريحة · أخضر', swatch: '#2f7a4a' },
      { id: 'cream', label: 'قبضة جلد · كريمي', swatch: '#e7dec5', priceDeltaEgp: 300 },
    ],
    specs: [
      { label: 'الوزن', value: '٣٥٠–٣٦٠ جم' },
      { label: 'الشكل', value: 'دائري (Round)' },
      { label: 'السطح', value: 'فايبر جلاس + كربون' },
      { label: 'التوازن', value: 'منخفض للتحكم' },
    ],
  },
  {
    id: 'pr-panorama-pro',
    category: 'padel-rackets',
    categoryLabel: 'مضارب البادل',
    name: 'بانوراما لايت ٣٤٥',
    subtitle: 'وزن خفيف · حماية مدمجة للمعصم',
    priceEgp: 6300,
    compareAtEgp: 6950,
    image: SHOP_IMAGES.padelRacket,
    imageStyle: {
      filter: 'hue-rotate(-18deg) brightness(1.02) contrast(1.05)',
      objectPosition: '50% 42%',
      transform: 'scale(1.04)',
    },
    stock: 10,
    description:
      'مصنوع بتوازن ذكي وتقنية تقليل الاهتزاز لتقديم أسرع ردود فعل ممكنة في المباريات الزوجية عالية السرعة.',
    variants: [
      { id: 'std', label: 'كربون 3K قياسي' },
      { id: 'pro-grip', label: 'مع قبضة أوفرجريب إضافية', priceDeltaEgp: 180 },
    ],
    specs: [
      { label: 'الوزن', value: '٣٤٠–٣٥٠ جم' },
      { label: 'الشكل', value: 'دمعة مدمج' },
      { label: 'السطح', value: 'كربون 3K' },
      { label: 'القلب', value: 'EVA Ultra Soft' },
    ],
  },

  // === الكرات والعلب (3 باقات) ===
  {
    id: 'bl-tennis-tin-3',
    category: 'balls',
    categoryLabel: 'الكرات والعلب',
    name: 'علبة كرات تنس مضغوطة (٣ كرات)',
    subtitle: 'لباد طبيعي عالي التحمل للملاعب الصلبة',
    priceEgp: 420,
    image: SHOP_IMAGES.ballsTube,
    stock: 48,
    featured: true,
    description:
      'كرات معتمدة لمباريات الملاعب الزرقاء الصلبة، تحافظ على ارتدادها الثابت وضغطها الداخلي حتى مع الحرارة العالية.',
    variants: [
      { id: '1tin', label: 'علبة واحدة (٣ كرات)' },
      { id: '3tins', label: 'باقة ٣ علب (٩ كرات)', priceDeltaEgp: 760 },
      { id: '6tins', label: 'باقة ٦ علب (١٨ كرة)', priceDeltaEgp: 1920 },
    ],
    specs: [
      { label: 'المحتوى', value: '٣ كرات لكل علبة' },
      { label: 'الملاعب', value: 'صلبة وزرقاء' },
      { label: 'اللباد', value: 'صوف طبيعي كثيف' },
      { label: 'المعيار', value: 'مطابق للبطولات' },
    ],
  },
  {
    id: 'bl-tennis-case-12',
    category: 'balls',
    categoryLabel: 'الكرات والعلب',
    name: 'صندوق تدريب تنس (١٢ كرة)',
    subtitle: 'مخصص للحصص والمجموعات',
    priceEgp: 1520,
    compareAtEgp: 1680,
    image: SHOP_IMAGES.ballsTube,
    imageStyle: {
      filter: 'contrast(1.06) brightness(0.96) saturate(1.08)',
      objectPosition: '58% 58%',
      transform: 'scale(1.08)',
    },
    tag: 'توفير ١٠٪',
    stock: 22,
    description:
      'أربع علب مضغوطة محفوظة بغطاء محكم لتزويدك بأكبر عدد من الكرات المتناسقة في التمارين الأسبوعية والمباريات الودية.',
    variants: [
      { id: 'hard', label: 'للملاعب الصلبة' },
      { id: 'all', label: 'لجميع الأسطح' },
    ],
    specs: [
      { label: 'المحتوى', value: '١٢ كرة (٤ علب)' },
      { label: 'الارتداد', value: '١٣٨–١٤٧ سم' },
      { label: 'العمر الافتراضي', value: 'طويل الأمد' },
    ],
  },
  {
    id: 'bl-padel-pro-pair',
    category: 'balls',
    categoryLabel: 'الكرات والعلب',
    name: 'كرات بادل برو (علبتان × ٣ كرات)',
    subtitle: 'سرعة ارتداد مثالية مع الزجاج',
    priceEgp: 790,
    image: SHOP_IMAGES.ballsTube,
    imageStyle: {
      filter: 'hue-rotate(14deg) brightness(1.03) saturate(0.92)',
      objectPosition: '40% 50%',
      transform: 'scale(1.05)',
    },
    stock: 30,
    description:
      'مصممة خصيصاً لملاعب البادل الزجاجية بسرعة متوازنة تتيح استمرار التبادلات الطويلة وتمنح دقة عالية عند اصطدامها بالجدران.',
    variants: [
      { id: 'pair', label: 'علبتان (٦ كرات)' },
      { id: 'quad', label: '٤ علب (١٢ كرة)', priceDeltaEgp: 710 },
    ],
    specs: [
      { label: 'الاستخدام', value: 'بادل زجاجي' },
      { label: 'الضغط', value: 'منخفض قليلاً للتحكم' },
      { label: 'المحتوى', value: '٦ كرات مضغوطة' },
    ],
  },

  // === ملابس النادي (4 قطع) ===
  {
    id: 'ap-club-polo-cream',
    category: 'apparel',
    categoryLabel: 'ملابس النادي',
    name: 'بولو بيلاكورتي المحبوك (كريمي)',
    subtitle: 'قطن مصري طويل التيلة · ياقة خضراء',
    priceEgp: 1850,
    image: SHOP_IMAGES.clubPolo,
    tag: 'قطن مصري',
    stock: 20,
    featured: true,
    description:
      'محبوك من القطن المصري الفاخر بتنفس طبيعي وقَصّة أنيقة تجمع بين أناقة الشرفة وأداء اللعب المريح تحت الشمس.',
    variants: [
      { id: 's', label: 'S' },
      { id: 'm', label: 'M' },
      { id: 'l', label: 'L' },
      { id: 'xl', label: 'XL' },
    ],
    specs: [
      { label: 'الخامة', value: '١٠٠٪ قطن مصري محبوك' },
      { label: 'اللون', value: 'كريمي مع أطراف خضراء' },
      { label: 'الأزرار', value: 'عرق اللؤلؤ الطبيعي' },
      { label: 'العناية', value: 'غسيل بارد لطيف' },
    ],
  },
  {
    id: 'ap-club-polo-forest',
    category: 'apparel',
    categoryLabel: 'ملابس النادي',
    name: 'بولو النادي الكلاسيكي (أخضر غابي)',
    subtitle: 'نسيج بارد ومسامي للمباريات الصيفية',
    priceEgp: 1750,
    image: SHOP_IMAGES.clubPolo,
    imageStyle: {
      filter: 'brightness(0.84) contrast(1.12) saturate(1.18) hue-rotate(6deg)',
      objectPosition: '52% 48%',
      transform: 'scale(1.06)',
    },
    stock: 16,
    description:
      'نسخة صيفية بدرجة الأخضر العميق المستوحاة من جدران النادي وأشجار السرو، بنسيج خفيف سريع الجفاف ومقاوم للتجعد.',
    variants: [
      { id: 's', label: 'S' },
      { id: 'm', label: 'M' },
      { id: 'l', label: 'L' },
      { id: 'xl', label: 'XL' },
      { id: 'xxl', label: 'XXL' },
    ],
    specs: [
      { label: 'الخامة', value: 'قطن بيكيه + إيلاستين' },
      { label: 'اللون', value: 'أخضر غابي داكن' },
      { label: 'القَصّة', value: 'مريحة للملاعب' },
    ],
  },
  {
    id: 'ap-court-polo-linen',
    category: 'apparel',
    categoryLabel: 'ملابس النادي',
    name: 'قميص تيرّاس كتان خفيف',
    subtitle: 'مثالي لما بعد المباراة على الشرفة',
    priceEgp: 2100,
    compareAtEgp: 2400,
    image: SHOP_IMAGES.clubPolo,
    imageStyle: {
      filter: 'sepia(0.22) brightness(1.04) contrast(0.95)',
      objectPosition: '44% 55%',
    },
    stock: 11,
    description:
      'قطعة أنيقة مصممة للانتقال بسلاسة من آخر شوط على الملعب الأزرق إلى جلسة العشاء على شرفة بيلاكورتي.',
    variants: [
      { id: 'm', label: 'M' },
      { id: 'l', label: 'L' },
      { id: 'xl', label: 'XL' },
    ],
    specs: [
      { label: 'الخامة', value: 'مزيج كتان وقطن مصري' },
      { label: 'الوزن', value: '١٨٥ جم/م²' },
      { label: 'التفاصيل', value: 'ياقة كلاسيكية مزدوجة' },
    ],
  },
  {
    id: 'ap-member-pack',
    category: 'apparel',
    categoryLabel: 'ملابس النادي',
    name: 'طقم النادي (بولو + جوارب قطنية × ٣)',
    subtitle: 'تجهيز متكامل بخصم الأعضاء',
    priceEgp: 2350,
    compareAtEgp: 2700,
    image: SHOP_IMAGES.clubPolo,
    imageStyle: {
      filter: 'saturate(0.86) brightness(1.02) contrast(1.04)',
      objectPosition: '50% 42%',
      transform: 'scale(1.04)',
    },
    tag: 'باقة النادي',
    stock: 13,
    description:
      'يضم قميص البولو الكريمي المحبوك مع ثلاثة أزواج من جوارب التنس السميكة المبطّنة لراحة إضافية داخل الملعب.',
    variants: [
      { id: 'm', label: 'M (جوارب 40-43)' },
      { id: 'l', label: 'L (جوارب 42-45)' },
      { id: 'xl', label: 'XL (جوارب 44-46)' },
    ],
    specs: [
      { label: 'المحتويات', value: 'بولو + ٣ جوارب ملاعب' },
      { label: 'الخامة', value: 'قطن مصري ١٠٠٪' },
      { label: 'التوفير', value: '٣٥٠ ج.م' },
    ],
  },

  // === الأحذية والحقائب والإكسسوارات (3 قطع) ===
  {
    id: 'gr-heritage-bag',
    category: 'gear',
    categoryLabel: 'الأحذية والحقائب',
    name: 'حقيبة مضارب بيلاكورتي كانفاس وجلد',
    subtitle: 'تتسع لـ ٤ مضارب وحذاء وملابس',
    priceEgp: 6800,
    compareAtEgp: 7500,
    image: SHOP_IMAGES.courtBag,
    tag: 'إصدار محدود',
    stock: 5,
    featured: true,
    description:
      'حقيبة سفر وملاعب مصنوعة من الكانفاس القطني السميك وأحزمة الجلد الطبيعي الخضراء الداكنة مع إكسسوارات نحاسية مطفية.',
    variants: [
      { id: 'cream-green', label: 'كانفاس كريمي × جلد أخضر', swatch: '#1b3a28' },
      { id: 'tan-green', label: 'بيج دافئ × جلد زيتوني', swatch: '#5f674e', priceDeltaEgp: 350 },
    ],
    specs: [
      { label: 'السعة', value: '٤٢ لتر (٤ مضارب)' },
      { label: 'الخامة', value: 'كانفاس ثقيل + جلد طبيعي' },
      { label: 'الإكسسوارات', value: 'نحاس مصقول مقاوم للصدأ' },
      { label: 'الجيوب', value: 'جيب معزول حرارياً للأوتار' },
    ],
  },
  {
    id: 'gr-court-shoes-white',
    category: 'gear',
    categoryLabel: 'الأحذية والحقائب',
    name: 'حذاء ملاعب كلاسيكي أبيض بنعل جام',
    subtitle: 'جلد طبيعي · ثبات عالٍ على الملاعب الصلبة',
    priceEgp: 5400,
    image: SHOP_IMAGES.courtShoes,
    featured: true,
    stock: 11,
    description:
      'تصميم خالد بجلد طبيعي أبيض ونعل مطاطي بلون الكراميل يوفر تماسكاً مثالياً عند التحرك الجانبي السريع في التنس والبادل.',
    variants: [
      { id: 'eu40', label: 'مقاس 40' },
      { id: 'eu41', label: 'مقاس 41' },
      { id: 'eu42', label: 'مقاس 42' },
      { id: 'eu43', label: 'مقاس 43' },
      { id: 'eu44', label: 'مقاس 44' },
      { id: 'eu45', label: 'مقاس 45' },
    ],
    specs: [
      { label: 'الخامة العلوية', value: 'جلد طبيعي مسامي' },
      { label: 'النعل', value: 'مطاط جام مانع للانزلاق' },
      { label: 'الكعب', value: 'تفصيلة أخضر بيلاكورتي' },
      { label: 'البطانة', value: 'نعل داخلي ماص للصدمات' },
    ],
  },
  {
    id: 'gr-grip-kit',
    category: 'gear',
    categoryLabel: 'الأحذية والحقائب',
    name: 'حقيبة يومية صغيرة + طقم قبضات',
    subtitle: 'مثالية لمضربي بادل وكراتك اليومية',
    priceEgp: 3650,
    image: SHOP_IMAGES.courtBag,
    imageStyle: {
      filter: 'brightness(0.95) contrast(1.06) sepia(0.14)',
      objectPosition: '50% 62%',
      transform: 'scale(1.12)',
    },
    stock: 14,
    description:
      'نسخة أصغر من حقيبة النادي الأيقونية مع ٣ قبضات أوفرجريب ممتصة للعرق وكاتم اهتزاز للمضرب.',
    variants: [
      { id: 'padel', label: 'نسخة بادل + ٣ قبضات' },
      { id: 'tennis', label: 'نسخة تنس + كاتم اهتزاز' },
    ],
    specs: [
      { label: 'السعة', value: '٢٤ لتر' },
      { label: 'الملحقات', value: '٣ أوفرجريب + كاتم' },
      { label: 'الحمل', value: 'كتف مبطّن قابل للفصل' },
    ],
  },
];

export const formatEgp = (amount: number): string => {
  return `${new Intl.NumberFormat('en-US').format(Math.round(amount))} ج.م`;
};
