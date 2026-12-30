import React, { useEffect, useRef } from 'react';
import { MEDIA_ASSETS } from '../data/assets';

function useRevealObserver(containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!targets.length) return;

    const revealVisibleOrPassed = () => {
      const vh = window.innerHeight || 900;
      targets.forEach((el) => {
        if (el.classList.contains('is-in')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > -200) {
          el.classList.add('is-in');
        } else if (rect.bottom <= 0) {
          el.classList.add('is-in');
        }
      });
    };

    const enterIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.95) {
            entry.target.classList.add('is-in');
          }
        });
      },
      { rootMargin: '80px 0px 0px 0px', threshold: 0.01 }
    );

    targets.forEach((el) => enterIo.observe(el));
    revealVisibleOrPassed();

    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    window.addEventListener('hashchange', revealVisibleOrPassed);
    window.addEventListener('resize', revealVisibleOrPassed);

    return () => {
      enterIo.disconnect();
      window.removeEventListener('scroll', revealVisibleOrPassed);
      window.removeEventListener('hashchange', revealVisibleOrPassed);
      window.removeEventListener('resize', revealVisibleOrPassed);
    };
  }, [containerRef]);
}

const MaskedWords: React.FC<{ text: string; baseIndex?: number }> = ({
  text,
  baseIndex = 0,
}) => (
  <>
    {text.split(' ').map((word, idx) => (
      <span
        key={`${word}-${idx}`}
        className="inline-block overflow-hidden align-top ml-[0.22em] last:ml-0 pb-[0.12em] -mb-[0.12em]"
      >
        <span data-word="" style={{ '--i': baseIndex + idx } as React.CSSProperties}>
          {word}
        </span>
      </span>
    ))}
  </>
);

export const ClubPages: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  useRevealObserver(wrapRef);

  return (
    <div ref={wrapRef} className="bg-[#f6f0e0] text-[#1b3a28]">
      {/* === 9.1 ABOUT (#club) === */}
      <section
        id="club"
        data-nav-tone="paper"
        className="min-h-screen pt-[clamp(96px,16vh,160px)] pb-[clamp(56px,9vh,110px)] px-[4.6vw] md:px-[3vw] overflow-x-clip"
      >
        <div className="grid grid-cols-1 md:grid-cols-[34vw_1fr] gap-y-10 md:gap-x-[4vw] items-stretch">
          {/* Right column (in RTL): Title & Copy */}
          <div className="flex flex-col justify-between gap-[4vh] text-right">
            <div data-reveal="" className="reveal-target">
              <h2
                aria-label="مكانٌ للعب والانتماء"
                className="font-ruqaa font-bold m-0 text-[#1b3a28] leading-[1.08]"
                style={{ fontSize: 'clamp(44px, 6.2vw, 96px)' }}
              >
                <span className="block">
                  <MaskedWords text="مكانٌ للعب" baseIndex={0} />
                </span>
                <span
                  data-script-mask=""
                  className="block font-ruqaa text-[#2f7a4a] mt-[0.05em] mr-[0.35em]"
                  style={{ fontSize: '1.08em' }}
                >
                  والانتماء
                </span>
              </h2>
            </div>

            <div
              data-reveal=""
              className="reveal-target font-editorial text-[#1b3a28]/90 max-w-[36ch]"
              style={{ fontSize: 'clamp(17px, 1.55vw, 24px)', lineHeight: 1.65 }}
            >
              {[
                { text: 'بيلاكورتي يجمع ناديَين خلف بوابةٍ واحدة:', indent: 0 },
                { text: 'التنس تحت ظلال النخيل والسرو،', indent: 1 },
                { text: 'والبادل بجوار الشرفة المضيئة،', indent: 1 },
                { text: 'وطاولة طويلة تجمع الجميع بعد المباراة.', indent: 2 },
              ].map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <span
                    data-copy-line=""
                    style={
                      {
                        '--i': i,
                        paddingRight: line.indent === 1 ? '1.8em' : line.indent === 2 ? '3em' : 0,
                      } as React.CSSProperties
                    }
                  >
                    {line.text}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Left column (in RTL): Full-bleed blue court photo */}
          <figure
            data-reveal=""
            className="reveal-photo reveal-from-right relative m-0 md:-ml-[3vw] overflow-hidden rounded-sm md:rounded-none"
            style={{ minHeight: 'clamp(300px, 54vh, 620px)' }}
          >
            <img
              src={MEDIA_ASSETS.aboutCourt}
              alt="ملعب تنس أزرق من الأعلى تتقاطع فوقه ظلال أشجار السرو الطويلة"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_72%] block"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0d2215]/55 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <figcaption
              className="absolute bottom-[6%] right-[8%] font-ruqaa font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
              style={{ fontSize: 'clamp(28px, 3.6vw, 56px)', lineHeight: 1.15 }}
            >
              ابقَ لمجموعةٍ أخرى
            </figcaption>
          </figure>
        </div>

        {/* Facts Row */}
        <dl
          data-reveal=""
          className="grid grid-cols-2 md:grid-cols-[34vw_1fr_1fr_1fr] gap-y-8 gap-x-[4vw] mt-[clamp(48px,8vh,96px)] pt-8 border-t border-[#1b3a28]/20 m-0"
        >
          {[
            { num: '٤', label: 'ملاعب تنس خارجية' },
            { num: '٣', label: 'ملاعب بادل زجاجية' },
            { num: '٧–٢٢', label: 'مفتوح يومياً' },
            { num: '١', label: 'نادي وشرفة رئيسية' },
          ].map((item, i) => (
            <div
              key={item.label}
              className="reveal-fact text-right"
              style={{ '--i': i } as React.CSSProperties}
            >
              <dt
                className="font-ruqaa font-bold text-[#1b3a28] tabular-nums leading-none"
                style={{ fontSize: 'clamp(42px, 4.8vw, 76px)' }}
              >
                {item.num}
              </dt>
              <dd
                className="font-ui text-[#1b3a28]/80 m-0 mt-3"
                style={{ fontSize: 'clamp(13px, 1.05vw, 16px)' }}
              >
                {item.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* === 9.2 TWO CLUBS (#courts) === */}
      <section
        id="courts"
        data-nav-tone="paper"
        className="pt-[clamp(72px,11vh,120px)] pb-[clamp(72px,13vh,140px)] px-[4.6vw] md:px-[3vw] overflow-x-clip border-t border-[#1b3a28]/15"
      >
        <div
          data-reveal=""
          className="reveal-target flex flex-col md:flex-row md:items-end justify-between gap-4 mb-[clamp(40px,7vh,76px)]"
        >
          <div>
            <p className="font-ui text-[13px] text-[#2f7a4a] mb-2">
              ملاعب معتمدة · إضاءة ليلية · أرضيات زرقاء احترافية
            </p>
            <h2
              className="font-ruqaa font-bold m-0 text-[#1b3a28] leading-[1.08]"
              style={{ fontSize: 'clamp(40px, 5.4vw, 82px)' }}
            >
              ناديان خلف <span className="text-[#2f7a4a]">بوابةٍ واحدة</span>
            </h2>
          </div>
          <p className="font-editorial text-[clamp(17px,1.35vw,21px)] text-[#1b3a28]/80 m-0 max-w-[42ch]">
            سواءً كنت تبحث عن هدوء التنس الفردي تحت أشجار السرو أو حماس مباريات البادل الزوجية، كل ملعب مُجهّز لراحة اللعب طوال اليوم.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[44vw_38vw] justify-between items-start gap-y-[14vw] md:gap-y-0">
          {/* Article 1: Tennis Club */}
          <article className="relative">
            <div data-reveal="" className="relative w-[84vw] md:w-full mx-auto">
              {/* Club badge patch */}
              <img
                src={MEDIA_ASSETS.clubBadge}
                alt=""
                referrerPolicy="no-referrer"
                className="reveal-patch absolute -top-[3.4vw] -right-[3.2vw] w-[19vw] md:w-[8.2vw] max-w-[130px] z-[3] pointer-events-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.2)]"
                style={{ '--patch-rot': '12deg' } as React.CSSProperties}
              />

              {/* Vines */}
              <img
                src={MEDIA_ASSETS.vineTop}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="reveal-vine-top flower-sway-corner absolute -left-[4vw] md:-left-[2.6vw] -top-[5vw] md:-top-[3vw] w-[36vw] md:w-[18vw] z-[2] pointer-events-none"
                style={{ transformOrigin: '12% 12%' }}
              />
              <img
                src={MEDIA_ASSETS.vineBottom}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="reveal-vine-bottom flower-sway-side absolute -right-[8vw] md:-right-[4.5vw] -bottom-[5vw] md:-bottom-[3vw] w-[42vw] md:w-[22vw] z-[2] pointer-events-none"
                style={{ transformOrigin: '88% 88%' }}
              />

              {/* Photo with inner cream frame */}
              <div className="reveal-photo relative overflow-hidden aspect-[4/4.6] bg-[#e8dfc8]">
                <img
                  src={MEDIA_ASSETS.tennisRest}
                  alt="لاعبة تنس تستريح على كرسي كريمي بأحذية بيضاء وبجانبها مضرب أخضر"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
                <div className="reveal-photo-frame" aria-hidden="true" />
              </div>
            </div>

            {/* Tennis Title & Copy */}
            <div data-reveal="" className="reveal-target mt-[clamp(32px,5vh,54px)] flex flex-col gap-4">
              <h3
                aria-label="نادي التنس"
                className="font-ruqaa font-bold m-0 text-[#1b3a28] leading-[1.02]"
                style={{ fontSize: 'clamp(42px, 5vw, 78px)' }}
              >
                <span className="inline-block ml-3">
                  <MaskedWords text="التنس" baseIndex={0} />
                </span>
                <span data-script-mask="" className="inline-block text-[#2f7a4a]">
                  كلوب
                </span>
              </h3>
              <p
                className="font-editorial m-0 text-[#1b3a28]/88 max-w-[40ch]"
                style={{ fontSize: 'clamp(16px, 1.35vw, 21px)', lineHeight: 1.6 }}
              >
                أربعة ملاعب صلبة وسط النخيل وأشجار السرو. تعال مع منافسٍ أو مدرب أو سلة كرات، والعب حتى يغيب الضوء.
              </p>
            </div>

            {/* Specs hairline rows */}
            <div data-reveal="" className="mt-8">
              {[
                { label: 'عدد الملاعب', value: 'أربعة ملاعب' },
                { label: 'الأرضية', value: 'هارد كورت أزرق' },
                { label: 'نمط اللعب', value: 'فردي وزوجي' },
              ].map((row, i) => (
                <div key={row.label} className="relative py-[0.72em] flex items-baseline justify-between gap-4">
                  <div
                    className="reveal-row-rule absolute inset-x-0 top-0 h-px bg-[#1b3a28]/28"
                    style={{ '--i': i } as React.CSSProperties}
                  />
                  <span className="font-ui text-[clamp(13px,0.95vw,15px)] text-[#1b3a28]/70">
                    {row.label}
                  </span>
                  <span className="font-editorial text-[clamp(20px,1.75vw,28px)] text-[#1b3a28]">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* Article 2: Padel Club (subtle editorial offset so both photos share viewport balance) */}
          <article className="relative md:mt-[7vh]">
            <div data-reveal="" className="relative w-[84vw] md:w-full mr-auto">
              <img
                src={MEDIA_ASSETS.padelBadge}
                alt=""
                referrerPolicy="no-referrer"
                className="reveal-patch absolute top-[3vw] -right-[1.8vw] w-[18vw] md:w-[7.8vw] max-w-[125px] z-[3] pointer-events-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.2)]"
                style={{ '--patch-rot': '-8deg' } as React.CSSProperties}
              />

              {/* Arch-framed photo */}
              <div className="reveal-photo relative overflow-hidden aspect-[3/4] rounded-t-full bg-[#e8dfc8]">
                <img
                  src={MEDIA_ASSETS.padelRest}
                  alt="لاعبة ترتدي بولو أخضر محبوك مستلقية على ملعب بادل أزرق وبجانبها مضرب وكرة"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
                <div className="reveal-photo-frame rounded-t-full" aria-hidden="true" />
              </div>
            </div>

            <div data-reveal="" className="reveal-target mt-[clamp(32px,5vh,54px)] flex flex-col gap-4">
              <h3
                aria-label="نادي البادل"
                className="font-ruqaa font-bold m-0 text-[#1b3a28] leading-[1.02]"
                style={{ fontSize: 'clamp(42px, 5vw, 78px)' }}
              >
                <span className="inline-block ml-3">
                  <MaskedWords text="البادل" baseIndex={0} />
                </span>
                <span data-script-mask="" className="inline-block text-[#2f7a4a]">
                  كلوب
                </span>
              </h3>
              <p
                className="font-editorial m-0 text-[#1b3a28]/88 max-w-[40ch]"
                style={{ fontSize: 'clamp(16px, 1.35vw, 21px)', lineHeight: 1.6 }}
              >
                ثلاثة ملاعب زجاجية على بُعد خطوات من الشرفة. أربعة لاعبين، كرة واحدة، وجدرانٌ تعيد الكرة إلى اللعب.
              </p>
            </div>

            <div data-reveal="" className="mt-8">
              {[
                { label: 'عدد الملاعب', value: 'ثلاثة ملاعب' },
                { label: 'الجدران', value: 'زجاج بانورامي وشبك' },
                { label: 'نمط اللعب', value: 'زوجي' },
              ].map((row, i) => (
                <div key={row.label} className="relative py-[0.72em] flex items-baseline justify-between gap-4">
                  <div
                    className="reveal-row-rule absolute inset-x-0 top-0 h-px bg-[#1b3a28]/28"
                    style={{ '--i': i } as React.CSSProperties}
                  />
                  <span className="font-ui text-[clamp(13px,0.95vw,15px)] text-[#1b3a28]/70">
                    {row.label}
                  </span>
                  <span className="font-editorial text-[clamp(20px,1.75vw,28px)] text-[#1b3a28]">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};
