import React from 'react';
import { BellacorteLogo } from './Icons';

export const Footer: React.FC = () => (
  <footer className="bg-[#142d1f] text-[#f4ecd6] px-[4.6vw] md:px-[3vw] py-12 border-t border-[#f4ecd6]/15">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
      <div className="flex items-center gap-4">
        <BellacorteLogo className="w-10 h-10 text-[#f4ecd6] shrink-0" />
        <div>
          <p className="font-ruqaa font-bold text-[24px] leading-none m-0">
            نادي بيلاكورتي للتنس والبادل
          </p>
          <p className="font-ui text-[13px] text-[#f4ecd6]/70 m-0 mt-1.5">
            التجمع الخامس · القاهرة الجديدة، مصر · مفتوح يومياً ٧ ص – ١٠ م
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 font-ui text-[14px] text-[#f4ecd6]/85">
        <a href="#club" className="hover:underline underline-offset-4">
          النادي
        </a>
        <a href="#courts" className="hover:underline underline-offset-4">
          الملاعب
        </a>
        <a href="#academy" className="hover:underline underline-offset-4">
          الأكاديمية
        </a>
        <a href="#shop" className="hover:underline underline-offset-4">
          المتجر
        </a>
        <a href="#book" className="hover:underline underline-offset-4">
          الحجز
        </a>
      </div>
    </div>

    <div className="mt-8 pt-6 border-t border-[#f4ecd6]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-ui text-[12px] text-[#f4ecd6]/60">
      <span>
        العملة المعتمدة: الجنيه المصري (ج.م) · إنستاباي · فودافون كاش · فوري · ميزة · فيزا · الدفع عند الاستلام
      </span>
      <span>© ٢٠٢٦ نادي بيلاكورتي</span>
    </div>
  </footer>
);
