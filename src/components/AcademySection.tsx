import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Users, X } from 'lucide-react';
import { formatEgp } from '../data/products';

interface ProgramItem {
  id: string;
  category: 'academy' | 'event';
  title: string;
  subtitle: string;
  schedule: string;
  priceEgp: number;
  priceUnit: string;
  spots: string;
  details: string;
}

const PROGRAMS: ProgramItem[] = [
  {
    id: 'ac-private-tennis',
    category: 'academy',
    title: 'تدريب تنس خاص (١ إلى ١)',
    subtitle: 'مع مدربين معتمدين دولياً · تطوير الإرسال واللعب الخطي',
    schedule: 'يومياً · ٧ صباحاً – ٩ مساءً',
    priceEgp: 750,
    priceUnit: 'للحصة (٦٠ دقيقة)',
    spots: 'يشمل الكرات والمضرب عند الحاجة',
    details:
      'جلسة تدريبية فردية مُفصّلة وفق مستواك الحالي، مع تحليل فني للحركة والوقفة وخطة تحسين أسبوعية واضحة.',
  },
  {
    id: 'ac-padel-clinic',
    category: 'academy',
    title: 'عيادة بادل للمجموعات (٤ لاعبين)',
    subtitle: 'إتقان اللعب على الزجاج وتكتيك الشبكة الزوجي',
    schedule: 'الأحد · الثلاثاء · الخميس (٧ م)',
    priceEgp: 380,
    priceUnit: 'للاعب / الحصة',
    spots: 'مجموعات منسقة حسب المستوى',
    details:
      'تدريب عملي تفاعلي على قراءة ارتدادات الزجاج وضربات البانديخا والفايبر مع مباراة تقييمية في نهاية الحصة.',
  },
  {
    id: 'ac-junior',
    category: 'academy',
    title: 'أكاديمية الناشئين (٧ – ١٥ سنة)',
    subtitle: 'تأسيس بدني ومهاري في بيئة مشجعة وآمنة',
    schedule: 'السبت والأربعاء (٤ عصراً)',
    priceEgp: 2400,
    priceUnit: 'شهرياً (٨ حصص)',
    spots: 'متاح الآن لموسم الشتاء',
    details:
      'برنامج شهري متكامل يُعلّم أساسيات التنس والتوافق الحركي وروح المنافسة الرياضية بإشراف مدربي النادي المتخصصين.',
  },
  {
    id: 'ev-friday-americano',
    category: 'event',
    title: 'بطولة أمريكانو بادل الجمعة',
    subtitle: 'سهرة ودية مع تغيير الشريك كل جولة',
    schedule: 'كل جمعة · ٦:٣٠ مساءً – ١٠ م',
    priceEgp: 450,
    priceUnit: 'رسوم الاشتراك للاعب',
    spots: '١٦ لاعباً · جوائز من متجر النادي',
    details:
      'أمسية اجتماعية تنافسية تشمل ٣ ساعات لعب متواصل، مياه وضيافة على الشرفة، وقسائم شراء للفائزين من متجر بيلاكورتي.',
  },
  {
    id: 'ev-sunset-social',
    category: 'event',
    title: 'أمسيات التنس والقهوة عند الغروب',
    subtitle: 'مباريات زوجية خفيفة مفتوحة لجميع الأعضاء والضيوف',
    schedule: 'السبت الأول والثالث من كل شهر',
    priceEgp: 300,
    priceUnit: 'للفرد (شامل الضيافة)',
    spots: 'مفتوحة للمبتدئين والمتوسطين',
    details:
      'فرصة مثالية للتعرّف على شركاء لعب جدد في أجواء مريحة تنتهي بجلسة قهوة وحوار حول طاولة النادي الطويلة.',
  },
  {
    id: 'ev-winter-open',
    category: 'event',
    title: 'كأس بيلاكورتي الشتوي المفتوح',
    subtitle: 'منافسات فردي وزوجي (تنس وبادل)',
    schedule: '١٥ – ١٧ يناير · الملاعب الرئيسية',
    priceEgp: 900,
    priceUnit: 'للفريق / اللاعب',
    spots: 'التسجيل المبكر متاح حتى ١٠ يناير',
    details:
      'أكبر فعاليات الموسم في النادي بمشاركة لاعبين من القاهرة والإسكندرية، مع تحكيم رسمي وتغطية مصورة كاملة.',
  },
];

const REGISTRATIONS_KEY = 'bellacorte-registrations';

interface SavedRegistration {
  id: string;
  programTitle: string;
  name: string;
  phone: string;
  level: string;
  priceEgp: number;
  createdAt: string;
}

export const AcademySection: React.FC = () => {
  const [tab, setTab] = useState<'all' | 'academy' | 'event'>('all');
  const [activeProgram, setActiveProgram] = useState<ProgramItem | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [level, setLevel] = useState('متوسط');
  const [error, setError] = useState('');
  const [done, setDone] = useState<SavedRegistration | null>(null);

  const visiblePrograms =
    tab === 'all' ? PROGRAMS : PROGRAMS.filter((p) => p.category === tab);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProgram) return;
    if (name.trim().length < 2) {
      setError('من فضلك أدخل اسمك الكامل.');
      return;
    }
    if (phone.replace(/\s+/g, '').length < 10) {
      setError('من فضلك أدخل رقم موبايل مصري صحيح.');
      return;
    }

    const reg: SavedRegistration = {
      id: `REG-${Math.floor(1000 + Math.random() * 9000)}`,
      programTitle: activeProgram.title,
      name: name.trim(),
      phone: phone.trim(),
      level,
      priceEgp: activeProgram.priceEgp,
      createdAt: new Date().toLocaleDateString('ar-EG'),
    };

    try {
      const prev = JSON.parse(window.localStorage.getItem(REGISTRATIONS_KEY) || '[]');
      window.localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify([reg, ...prev]));
    } catch {
      // ignore storage errors
    }

    setDone(reg);
    setError('');
  };

  const closeModal = () => {
    setActiveProgram(null);
    setDone(null);
    setError('');
    setName('');
    setPhone('');
  };

  return (
    <section
      id="academy"
      data-nav-tone="paper"
      className="bg-[#f6f0e0] text-[#1b3a28] pt-[clamp(72px,11vh,120px)] pb-[clamp(72px,12vh,130px)] px-[4.6vw] md:px-[3vw] border-t border-[#1b3a28]/15"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1b3a28]/20">
        <div>
          <p className="font-ui text-[13px] text-[#2f7a4a] mb-2">
            التدريب · البطولات · الأمسيات الاجتماعية
          </p>
          <h2
            className="font-ruqaa font-bold m-0 text-[#1b3a28] leading-[1.06]"
            style={{ fontSize: 'clamp(40px, 5.4vw, 82px)' }}
          >
            الأكاديمية <span className="text-[#2f7a4a]">والفعاليات</span>
          </h2>
        </div>

        <div className="flex items-center gap-2" role="tablist" aria-label="تصفية البرامج">
          {[
            { id: 'all' as const, label: 'الكل' },
            { id: 'academy' as const, label: 'برامج التدريب' },
            { id: 'event' as const, label: 'البطولات والأمسيات' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`font-ui text-[14px] px-4 py-2 rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#1b3a28] text-[#f4ecd6] border-[#1b3a28]'
                  : 'border-[#1b3a28]/25 text-[#1b3a28] hover:border-[#1b3a28]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Grid of Programs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 mt-10">
        {visiblePrograms.map((prog, i) => (
          <article
            key={prog.id}
            className="flex flex-col justify-between pt-5 border-t border-[#1b3a28]/25"
          >
            <div>
              <div className="flex items-center justify-between gap-3 font-ui text-[12px] text-[#2f7a4a] mb-2">
                <span>{prog.category === 'academy' ? 'أكاديمية بيلاكورتي' : 'فعالية مجدولة'}</span>
                <span className="tabular-nums opacity-60">0{i + 1}</span>
              </div>

              <h3 className="font-ruqaa font-bold text-[28px] leading-[1.2] text-[#1b3a28] m-0">
                {prog.title}
              </h3>

              <p className="font-editorial text-[17px] leading-[1.55] text-[#1b3a28]/82 mt-2 mb-4">
                {prog.details}
              </p>

              <div className="space-y-1.5 font-ui text-[13px] text-[#1b3a28]/75">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#2f7a4a] shrink-0" />
                  <span>{prog.schedule}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-[#2f7a4a] shrink-0" />
                  <span>{prog.spots}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 mt-6 border-t border-[#1b3a28]/12">
              <div>
                <span className="font-ui font-bold text-[19px] tabular-nums block leading-tight">
                  {formatEgp(prog.priceEgp)}
                </span>
                <span className="font-ui text-[11px] text-[#1b3a28]/60">
                  {prog.priceUnit}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveProgram(prog)}
                className="font-ui text-[13px] px-4 py-2 rounded-full border border-[#1b3a28] text-[#1b3a28] hover:bg-[#1b3a28] hover:text-[#f4ecd6] transition-colors cursor-pointer whitespace-nowrap"
              >
                {prog.category === 'academy' ? 'احجز مقعدك' : 'سجّل الآن'}
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Registration Modal */}
      {activeProgram && (
        <div
          className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-label={activeProgram.title}
        >
          <div
            className="bg-[#f6f0e0] text-[#1b3a28] w-full max-w-[500px] p-6 md:p-8 border border-[#1b3a28]/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1b3a28]/15">
              <div>
                <p className="font-ui text-[12px] text-[#2f7a4a] m-0 mb-1">
                  {activeProgram.category === 'academy' ? 'حجز تدريب' : 'تسجيل فعالية'}
                </p>
                <h3 className="font-ruqaa font-bold text-[28px] leading-tight m-0">
                  {activeProgram.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="إغلاق"
                className="p-2 rounded-full border border-[#1b3a28]/25 hover:bg-[#1b3a28] hover:text-[#f4ecd6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {done ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#2f7a4a] mx-auto" />
                <h4 className="font-ruqaa text-[30px] m-0">تم تسجيل طلبك بنجاح</h4>
                <p className="font-ui text-[14px] text-[#1b3a28]/80 m-0">
                  رقم التسجيل: <strong className="tabular-nums">{done.id}</strong>
                  <br />
                  سيتواصل معك فريق النادي خلال ساعات لتأكيد الموعد والدفع.
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="mt-4 font-ui text-[14px] px-6 py-2.5 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] cursor-pointer"
                >
                  حسناً
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="flex items-center gap-2 font-ui text-[13px] text-[#1b3a28]/75 bg-[#ebe3cf]/70 px-3.5 py-2.5">
                  <Clock className="w-4 h-4 text-[#2f7a4a] shrink-0" />
                  <span>
                    {activeProgram.schedule} —{' '}
                    <strong className="tabular-nums">
                      {formatEgp(activeProgram.priceEgp)}
                    </strong>
                  </span>
                </div>

                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full font-ui text-[14px] bg-white/80 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28]"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="رقم الموبايل المصري"
                  dir="ltr"
                  className="w-full font-ui text-[14px] text-right bg-white/80 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28]"
                />
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full font-ui text-[14px] bg-white/80 border border-[#1b3a28]/25 px-4 py-2.5 focus:outline-none focus:border-[#1b3a28]"
                >
                  <option value="مبتدئ">المستوى: مبتدئ</option>
                  <option value="متوسط">المستوى: متوسط</option>
                  <option value="متقدم">المستوى: متقدم</option>
                </select>

                {error && <p className="font-ui text-[13px] text-red-700 m-0">{error}</p>}

                <button
                  type="submit"
                  className="w-full font-ui text-[15px] font-semibold py-3 rounded-full bg-[#1b3a28] text-[#f4ecd6] hover:bg-[#24492f] transition-colors cursor-pointer"
                >
                  تأكيد التسجيل (الدفع بالنادي أو إنستاباي)
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
