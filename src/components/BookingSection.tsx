import React, { useEffect, useMemo, useRef, useState } from 'react';

interface BookingRecord {
  day: string; // YYYY-MM-DD
  courtId: string;
  hour: number;
}

const STORAGE_KEY = 'bellacorte-bookings';

const TREES: Array<[number, number, number]> = [
  [198, 12, 10],
  [385, 16, 12],
  [572, 12, 10],
  // east group trees (index >= 3)
  [778, 40, 13],
  [812, 96, 16],
  [790, 170, 12],
  [822, 238, 14],
  [796, 310, 15],
  [826, 372, 11],
  [866, 24, 11],
  [1030, 128, 9],
  [1200, 128, 9],
  [1362, 34, 14],
  [1384, 100, 11],
  [1366, 178, 15],
  [1386, 262, 12],
  [1364, 336, 14],
];

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7:00 .. 21:00

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getAvailableDays() {
  const now = new Date();
  const startOffset = now.getHours() >= 21 ? 1 : 0;
  const days: Array<{ iso: string; label: string }> = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + startOffset + i);
    const label = d.toLocaleDateString('ar-EG', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    days.push({ iso: toIsoDate(d), label });
  }
  return days;
}

function courtLabel(courtId: string): string {
  if (courtId.startsWith('tennis-')) {
    return `ملعب تنس ${courtId.replace('tennis-', '')}`;
  }
  return `ملعب بادل ${courtId.replace('padel-', '')}`;
}

function readBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBookings(list: BookingRecord[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // keep in memory if storage throws
  }
}

export const BookingSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [planVisible, setPlanVisible] = useState(false);
  const [isUpright, setIsUpright] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= window.innerHeight
  );

  const days = useMemo(() => getAvailableDays(), []);
  const [selectedDay, setSelectedDay] = useState<string>(days[0].iso);
  const [selectedCourt, setSelectedCourt] = useState<string | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>(() => readBookings());
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    const onResize = () => setIsUpright(window.innerWidth <= window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const check = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.15) setPlanVisible(true);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting || entries[0]?.boundingClientRect.top < window.innerHeight * 1.15) {
          setPlanVisible(true);
        }
      },
      { rootMargin: '120px 0px 0px 0px', threshold: 0.01 }
    );
    io.observe(el);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('hashchange', check);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('hashchange', check);
    };
  }, []);

  const todayIso = toIsoDate(new Date());
  const currentHour = new Date().getHours();

  const isHourDisabled = (hour: number) => {
    if (selectedDay === todayIso && hour <= currentHour) return true;
    if (!selectedCourt) return false;
    return bookings.some(
      (b) => b.day === selectedDay && b.courtId === selectedCourt && b.hour === hour
    );
  };

  useEffect(() => {
    if (selectedHour !== null && isHourDisabled(selectedHour)) {
      setSelectedHour(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDay, selectedCourt, bookings]);

  const upcomingBookings = useMemo(() => {
    return [...bookings]
      .filter((b) => b.day > todayIso || (b.day === todayIso && b.hour > currentHour))
      .sort((a, b) => (a.day === b.day ? a.hour - b.hour : a.day.localeCompare(b.day)));
  }, [bookings, todayIso, currentHour]);

  const dayObj = days.find((d) => d.iso === selectedDay) || days[0];

  const handleReserve = () => {
    if (!selectedCourt || selectedHour === null || isHourDisabled(selectedHour)) return;
    const next = [...bookings, { day: selectedDay, courtId: selectedCourt, hour: selectedHour }];
    setBookings(next);
    writeBookings(next);
    setSelectedHour(null);
    setSavedMessage('تم حفظ الحجز على هذا الجهاز بنجاح.');
    window.setTimeout(() => setSavedMessage(''), 3200);
  };

  const handleCancel = (rec: BookingRecord) => {
    const next = bookings.filter(
      (b) => !(b.day === rec.day && b.courtId === rec.courtId && b.hour === rec.hour)
    );
    setBookings(next);
    writeBookings(next);
  };

  // Compute ball marker coordinates on SVG plan
  const ballPos = useMemo(() => {
    if (!selectedCourt) return null;
    if (selectedCourt.startsWith('tennis-')) {
      const idx = Number(selectedCourt.replace('tennis-', '')) - 1;
      return { x: 20 + 186 * idx + 168 * 0.64, y: 30 + 215 };
    }
    const idx = Number(selectedCourt.replace('padel-', '')) - 1;
    const baseX = 890 + 169 * idx + 105 * 0.64;
    const baseY = 145 + 140;
    return isUpright ? { x: baseX - 728, y: baseY + 392 } : { x: baseX, y: baseY };
  }, [selectedCourt, isUpright]);

  const renderTree = (t: [number, number, number], idx: number) => {
    const [x, y, r] = t;
    return (
      <g
        key={`${x}-${y}`}
        className="plan-tree pointer-events-none"
        style={{ '--ti': idx } as React.CSSProperties}
      >
        <line
          x1={x}
          y1={y}
          x2={x + 3.6 * r}
          y2={y + 2.3 * r}
          stroke="#06170d"
          strokeOpacity="0.3"
          strokeWidth={1.7 * r}
          strokeLinecap="round"
        />
        <circle cx={x} cy={y} r={r} fill="#35693f" />
        <circle cx={x - 0.2 * r} cy={y - 0.2 * r} r={0.5 * r} fill="#4f8a55" />
      </g>
    );
  };

  return (
    <section
      id="book"
      ref={sectionRef}
      data-nav-tone="felt"
      className={`stage-bg grain-layer relative text-[#f4ecd6] pt-[clamp(80px,13vh,140px)] pb-[clamp(64px,9vh,110px)] px-[4.6vw] md:px-[3vw] overflow-hidden ${
        planVisible ? 'plan-in' : ''
      }`}
    >
      <div className="relative z-[1]">
        {/* Intro Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2
            aria-label="اختر ملعبك"
            className="font-ruqaa font-bold m-0 text-[#f4ecd6] leading-[1.05]"
            style={{ fontSize: 'clamp(44px, 6vw, 92px)' }}
          >
            اختر <span className="inline-block mr-2">ملعبك</span>
          </h2>
          <p
            className="font-editorial m-0 text-[#f4ecd6]/85 max-w-[38ch]"
            style={{ fontSize: 'clamp(17px, 1.45vw, 22px)', lineHeight: 1.55 }}
          >
            اختر الملعب مباشرةً من المخطط، ثم حدّد اليوم والساعة المناسبة. الحجز الواحد لمدة ساعة كاملة.
          </p>
        </div>

        {/* Interactive SVG Court Plan */}
        <div className="my-[clamp(28px,4vh,48px)] mx-auto" dir="ltr">
          <svg
            role="group"
            aria-label="مخطط ملاعب نادي بيلاكورتي"
            viewBox={isUpright ? '14 0 738 800' : '20 0 1380 410'}
            className="w-full max-w-[158vh] mx-auto block overflow-visible"
          >
            {/* 4 Tennis Courts */}
            {[0, 1, 2, 3].map((i) => {
              const x = 20 + 186 * i;
              const id = `tennis-${i + 1}`;
              const pressed = selectedCourt === id;
              return (
                <g
                  key={id}
                  className="court-btn plan-item"
                  style={{ '--delay': i * 90 } as React.CSSProperties}
                  role="button"
                  tabIndex={0}
                  aria-pressed={pressed}
                  aria-label={`ملعب تنس ${i + 1}`}
                  data-id={id}
                  onClick={() => setSelectedCourt(id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedCourt(id);
                    }
                  }}
                >
                  <rect
                    className="court-hit"
                    x={x - 4}
                    y={26}
                    width={176}
                    height={365}
                    rx={6}
                    fill="transparent"
                  />
                  <rect x={x} y={30} width={168} height={357} rx={3} fill="#2c5a3b" />
                  <rect
                    className="court-floor"
                    x={x + 26.4}
                    y={68}
                    width={115.2}
                    height={249.6}
                    fill="#2b5c8a"
                  />
                  {/* Court lines (doubles + singles + service + center) */}
                  <g fill="none" stroke="#f4ecd6" strokeWidth="1.6" className="court-line">
                    <rect
                      className="court-chalk"
                      style={{ '--len': 730, '--delay': i * 90 } as React.CSSProperties}
                      x={x + 26.4}
                      y={68}
                      width={115.2}
                      height={249.6}
                    />
                    <line
                      className="court-chalk"
                      style={{ '--len': 250, '--delay': i * 90 } as React.CSSProperties}
                      x1={x + 26.4 + 14.4}
                      y1={68}
                      x2={x + 26.4 + 14.4}
                      y2={317.6}
                    />
                    <line
                      className="court-chalk"
                      style={{ '--len': 250, '--delay': i * 90 } as React.CSSProperties}
                      x1={x + 26.4 + 115.2 - 14.4}
                      y1={68}
                      x2={x + 26.4 + 115.2 - 14.4}
                      y2={317.6}
                    />
                    <line
                      className="court-chalk"
                      style={{ '--len': 87, '--delay': i * 90 } as React.CSSProperties}
                      x1={x + 26.4 + 14.4}
                      y1={192.8 - 67.2}
                      x2={x + 26.4 + 115.2 - 14.4}
                      y2={192.8 - 67.2}
                    />
                    <line
                      className="court-chalk"
                      style={{ '--len': 87, '--delay': i * 90 } as React.CSSProperties}
                      x1={x + 26.4 + 14.4}
                      y1={192.8 + 67.2}
                      x2={x + 26.4 + 115.2 - 14.4}
                      y2={192.8 + 67.2}
                    />
                    <line
                      className="court-chalk"
                      style={{ '--len': 135, '--delay': i * 90 } as React.CSSProperties}
                      x1={x + 84}
                      y1={192.8 - 67.2}
                      x2={x + 84}
                      y2={192.8 + 67.2}
                    />
                    <line
                      x1={x + 26.4 - 9.5}
                      y1={192.8}
                      x2={x + 26.4 + 115.2 + 9.5}
                      y2={192.8}
                      strokeWidth="2.6"
                    />
                  </g>
                  <text
                    x={x + 84}
                    y={364}
                    fill="#f4ecd6"
                    textAnchor="middle"
                    fontFamily="Amiri, serif"
                    fontSize={isUpright ? 31 : 25}
                  >
                    تنس {i + 1}
                  </text>
                </g>
              );
            })}

            {/* First 3 trees between tennis courts */}
            {TREES.slice(0, 3).map((t, i) => renderTree(t, i))}

            {/* East Group: Clubhouse + 3 Padel Courts + 14 Trees */}
            <g transform={isUpright ? 'translate(-728 392)' : undefined}>
              {/* Clubhouse */}
              <g className="plan-item" style={{ '--delay': 450 } as React.CSSProperties}>
                <rect x={890} y={24} width={443} height={80} rx={3} fill="#d9c9a3" />
                <g fill="none" stroke="#8d7a53" strokeWidth="1.5">
                  <line x1={890} y1={24} x2={930} y2={64} />
                  <line x1={890} y1={104} x2={930} y2={64} />
                  <line x1={1333} y1={24} x2={1293} y2={64} />
                  <line x1={1333} y1={104} x2={1293} y2={64} />
                  <line x1={930} y1={64} x2={1293} y2={64} />
                </g>
                <text
                  x={1111}
                  y={90}
                  fill="#1b3a28"
                  textAnchor="middle"
                  fontFamily="Aref Ruqaa, serif"
                  fontWeight="700"
                  fontSize={isUpright ? 30 : 27}
                >
                  مبنى النادي والشرفة
                </text>
              </g>

              {/* 3 Padel Courts */}
              {[0, 1, 2].map((i) => {
                const x = 890 + 169 * i;
                const y = 145;
                const id = `padel-${i + 1}`;
                const pressed = selectedCourt === id;
                return (
                  <g
                    key={id}
                    className="court-btn plan-item"
                    style={{ '--delay': 360 + i * 90 } as React.CSSProperties}
                    role="button"
                    tabIndex={0}
                    aria-pressed={pressed}
                    aria-label={`ملعب بادل ${i + 1}`}
                    data-id={id}
                    onClick={() => setSelectedCourt(id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedCourt(id);
                      }
                    }}
                  >
                    <rect
                      className="court-hit"
                      x={x - 6}
                      y={y - 6}
                      width={117}
                      height={258}
                      rx={6}
                      fill="transparent"
                    />
                    <rect
                      className="court-floor"
                      x={x}
                      y={y}
                      width={105}
                      height={210}
                      fill="#2b5c8a"
                    />
                    <g fill="none" stroke="#f4ecd6" strokeWidth="1.6" className="court-line">
                      <line
                        className="court-chalk"
                        style={{ '--len': 105, '--delay': 360 + i * 90 } as React.CSSProperties}
                        x1={x}
                        y1={y + 32}
                        x2={x + 105}
                        y2={y + 32}
                      />
                      <line
                        className="court-chalk"
                        style={{ '--len': 105, '--delay': 360 + i * 90 } as React.CSSProperties}
                        x1={x}
                        y1={y + 178}
                        x2={x + 105}
                        y2={y + 178}
                      />
                      <line
                        className="court-chalk"
                        style={{ '--len': 150, '--delay': 360 + i * 90 } as React.CSSProperties}
                        x1={x + 52.5}
                        y1={y + 30}
                        x2={x + 52.5}
                        y2={y + 180}
                      />
                      <line x1={x - 4} y1={y + 105} x2={x + 109} y2={y + 105} strokeWidth="2.6" />
                      {/* Glass walls */}
                      <path
                        d={`M ${x} ${y + 42} L ${x} ${y} L ${x + 105} ${y} L ${x + 105} ${y + 42}`}
                        strokeWidth="4"
                      />
                      <path
                        d={`M ${x} ${y + 168} L ${x} ${y + 210} L ${x + 105} ${y + 210} L ${x + 105} ${y + 168}`}
                        strokeWidth="4"
                      />
                      {/* Dashed mesh sides */}
                      <line
                        x1={x}
                        y1={y + 42}
                        x2={x}
                        y2={y + 168}
                        strokeWidth="1.4"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1={x + 105}
                        y1={y + 42}
                        x2={x + 105}
                        y2={y + 168}
                        strokeWidth="1.4"
                        strokeDasharray="3 3"
                      />
                    </g>
                    <text
                      x={x + 52.5}
                      y={y + 240}
                      fill="#f4ecd6"
                      textAnchor="middle"
                      fontFamily="Amiri, serif"
                      fontSize={isUpright ? 30 : 25}
                    >
                      بادل {i + 1}
                    </text>
                  </g>
                );
              })}

              {/* Remaining 14 trees */}
              {TREES.slice(3).map((t, i) => renderTree(t, i + 3))}
            </g>

            {/* Hopping Ball Marker */}
            {ballPos && (
              <circle
                className="ball-marker pointer-events-none"
                cx={0}
                cy={0}
                r={7.5}
                fill="#d8e34a"
                stroke="#f4f7c4"
                strokeWidth="1.4"
                style={{
                  transform: `translate(${ballPos.x}px, ${ballPos.y}px)`,
                  opacity: 1,
                }}
              />
            )}
          </svg>
        </div>

        {/* Booking Desk (3 columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-[24fr_42fr_28fr] gap-y-10 lg:gap-x-[3.4vw] pt-6 border-t border-[#f4ecd6]/20">
          {/* Day Fieldset */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="font-ui text-[14px] text-[#f4ecd6]/75 mb-4">اليوم</legend>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:flex lg:flex-wrap gap-2">
              {days.map((d) => {
                const active = selectedDay === d.iso;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedDay(d.iso)}
                    className={`font-ui text-[clamp(14px,1.1vw,16px)] px-3.5 py-2 min-h-[42px] rounded-full border-[1.5px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#f4ecd6] text-[#1b3a28] border-[#f4ecd6]'
                        : 'bg-transparent text-[#f4ecd6] border-[#f4ecd6]/75 hover:bg-[#f4ecd6] hover:text-[#1b3a28]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Hour Fieldset */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="font-ui text-[14px] text-[#f4ecd6]/75 mb-4">
              الساعة (٧ صباحاً – ١٠ مساءً)
            </legend>
            <div className="grid grid-cols-5 lg:flex lg:flex-wrap gap-2">
              {HOURS.map((h) => {
                const disabled = isHourDisabled(h);
                const active = selectedHour === h;
                return (
                  <button
                    key={h}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => setSelectedHour(h)}
                    className={`font-ui tabular-nums text-[clamp(14px,1.1vw,16px)] px-3.5 py-2 min-h-[42px] rounded-full border-[1.5px] transition-colors ${
                      disabled
                        ? 'border-transparent text-[#f4ecd6]/40 line-through cursor-default'
                        : active
                        ? 'bg-[#f4ecd6] text-[#1b3a28] border-[#f4ecd6] cursor-pointer'
                        : 'bg-transparent text-[#f4ecd6] border-[#f4ecd6]/75 hover:bg-[#f4ecd6] hover:text-[#1b3a28] cursor-pointer'
                    }`}
                  >
                    {h}:00
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Your Booking Summary & Reserve */}
          <div className="flex flex-col justify-between">
            <div>
              <p className="font-ui text-[14px] text-[#f4ecd6]/75 m-0 mb-3">حجزك</p>
              <output className="block font-ruqaa text-[clamp(26px,2.5vw,38px)] leading-[1.2] min-h-[2.4em] text-[#f4ecd6]">
                {!selectedCourt && 'اختر ملعباً من المخطط'}
                {selectedCourt &&
                  selectedHour === null &&
                  `${courtLabel(selectedCourt)}، ${dayObj.label}. اختر ساعة`}
                {selectedCourt &&
                  selectedHour !== null &&
                  `${courtLabel(selectedCourt)}، ${dayObj.label}، الساعة ${selectedHour}:00`}
              </output>

              <button
                type="button"
                disabled={!selectedCourt || selectedHour === null}
                onClick={handleReserve}
                className={`mt-5 w-full sm:w-auto font-ui text-[clamp(16px,1.35vw,20px)] font-semibold px-9 py-3 min-h-[52px] rounded-full transition-colors ${
                  !selectedCourt || selectedHour === null
                    ? 'bg-[#f4ecd6]/45 text-[#1b3a28] cursor-default'
                    : 'bg-[#f4ecd6] text-[#1b3a28] hover:bg-white cursor-pointer'
                }`}
              >
                تأكيد الحجز
              </button>

              {savedMessage && (
                <p className="font-ui text-[14px] text-[#d8e34a] mt-3 m-0">{savedMessage}</p>
              )}
            </div>

            {/* Upcoming Saved Bookings */}
            {upcomingBookings.length > 0 && (
              <div className="mt-8 pt-4 border-t border-[#f4ecd6]/25">
                <p className="font-ui text-[13px] text-[#f4ecd6]/70 m-0 mb-2">
                  حجوزاتك القادمة المحفوظة
                </p>
                <ul className="m-0 p-0 list-none">
                  {upcomingBookings.map((rec) => {
                    const desc = `${courtLabel(rec.courtId)}، ${rec.day}، ${rec.hour}:00`;
                    return (
                      <li
                        key={`${rec.day}-${rec.courtId}-${rec.hour}`}
                        className="flex items-center justify-between gap-3 py-2 border-t border-[#f4ecd6]/25 font-ui text-[14px]"
                      >
                        <span className="tabular-nums">{desc}</span>
                        <button
                          type="button"
                          onClick={() => handleCancel(rec)}
                          aria-label={`إلغاء ${desc}`}
                          className="underline underline-offset-4 text-[#f4ecd6]/85 hover:text-white cursor-pointer py-1 px-2"
                        >
                          إلغاء
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
