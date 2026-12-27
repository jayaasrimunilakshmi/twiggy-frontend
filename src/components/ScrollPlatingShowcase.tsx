import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ShieldCheck, Sparkles, Utensils } from 'lucide-react';

interface FlyingDishConfig {
  id: string;
  label: string;
  image: string;
  startX: number; // vw-like px offset
  startY: number;
  startZ: number;
  startRotX: number;
  startRotY: number;
  startRotZ: number;
  endX: number;
  endY: number;
  endRotZ: number;
  sizeClass: string;
  delayStart: number; // 0..0.45
  delayEnd: number;   // 0.6..0.95
}

const FLYING_DISHES: FlyingDishConfig[] = [
  {
    id: 'biryani',
    label: 'Saffron Biryani',
    image: '/images/cuisine-biryani.jpg',
    startX: -460,
    startY: -310,
    startZ: 280,
    startRotX: 42,
    startRotY: -38,
    startRotZ: -34,
    endX: -120,
    endY: -62,
    endRotZ: -6,
    sizeClass: 'h-32 w-32 sm:h-40 sm:w-40',
    delayStart: 0.0,
    delayEnd: 0.62,
  },
  {
    id: 'dosa',
    label: 'Masala Dosa',
    image: '/images/cuisine-south-indian.jpg',
    startX: 480,
    startY: -240,
    startZ: 340,
    startRotX: -30,
    startRotY: 44,
    startRotZ: 36,
    endX: 122,
    endY: -50,
    endRotZ: 8,
    sizeClass: 'h-32 w-32 sm:h-40 sm:w-40',
    delayStart: 0.06,
    delayEnd: 0.68,
  },
  {
    id: 'paneer',
    label: 'Paneer Tikka Masala',
    image: '/images/cuisine-north-indian.jpg',
    startX: -440,
    startY: 270,
    startZ: 240,
    startRotX: -36,
    startRotY: -28,
    startRotZ: 28,
    endX: -102,
    endY: 66,
    endRotZ: -5,
    sizeClass: 'h-28 w-28 sm:h-36 sm:w-36',
    delayStart: 0.12,
    delayEnd: 0.74,
  },
  {
    id: 'street',
    label: 'Pav Bhaji',
    image: '/images/cuisine-street-food.jpg',
    startX: 430,
    startY: 260,
    startZ: 300,
    startRotX: 34,
    startRotY: 32,
    startRotZ: -26,
    endX: 108,
    endY: 64,
    endRotZ: 7,
    sizeClass: 'h-28 w-28 sm:h-36 sm:w-36',
    delayStart: 0.18,
    delayEnd: 0.80,
  },
  {
    id: 'seafood',
    label: 'Coastal Prawns',
    image: '/images/cuisine-seafood.jpg',
    startX: 0,
    startY: -400,
    startZ: 420,
    startRotX: 52,
    startRotY: 16,
    startRotZ: 22,
    endX: 4,
    endY: -106,
    endRotZ: 2,
    sizeClass: 'h-24 w-24 sm:h-32 sm:w-32',
    delayStart: 0.24,
    delayEnd: 0.84,
  },
  {
    id: 'healthy',
    label: 'Grain Bowl',
    image: '/images/cuisine-healthy.jpg',
    startX: -310,
    startY: -60,
    startZ: 320,
    startRotX: 28,
    startRotY: -50,
    startRotZ: -24,
    endX: 0,
    endY: 0,
    endRotZ: 0,
    sizeClass: 'h-28 w-28 sm:h-36 sm:w-36',
    delayStart: 0.28,
    delayEnd: 0.88,
  },
  {
    id: 'dessert',
    label: 'Gulab Jamun',
    image: '/images/cuisine-desserts.jpg',
    startX: 260,
    startY: 320,
    startZ: 260,
    startRotX: -40,
    startRotY: -22,
    startRotZ: 30,
    endX: 2,
    endY: 102,
    endRotZ: -3,
    sizeClass: 'h-24 w-24 sm:h-32 sm:w-32',
    delayStart: 0.34,
    delayEnd: 0.94,
  },
];

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number): number {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function ScrollPlatingShowcase() {
  const containerRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', onChange);
      if (mq.matches) {
        setProgress(1);
        return () => mq.removeEventListener?.('change', onChange);
      }
    }

    let rafId: number | null = null;
    const updateProgress = () => {
      rafId = null;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = -rect.top;
      setProgress(clamp01(scrolled / totalScrollable));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const effective = reducedMotion ? 1 : progress;
  const plateTilt = 46 - easeOutCubic(effective) * 32; // tilts smoothly from 46deg -> 14deg
  const plateScale = 0.84 + easeOutCubic(effective) * 0.16;

  const phaseLabel =
    effective < 0.34
      ? '01 · Pick cravings in Tamil, Tanglish, Hindi, Hinglish or English'
      : effective < 0.72
        ? '02 · Genie checks allergens, diet & hard budget live via MCP'
        : '03 · Plated & locked with cryptographic two-phase checkout';

  return (
    <section
      ref={containerRef}
      aria-labelledby="plating-showcase-title"
      className={reducedMotion ? 'relative py-10' : 'relative h-[200vh] w-full'}
    >
      <div
        className={`${
          reducedMotion ? 'relative py-8' : 'sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center'
        } overflow-x-clip overflow-y-hidden border-y border-white/10 bg-gradient-to-br from-[#0F0E0D] via-[#151311] to-[#1D1813] px-4 sm:px-8 lg:px-12`}
      >
        {/* Warm golden studio halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(244,185,66,0.16) 0%, rgba(52,211,153,0.05) 38%, rgba(15,14,13,0.92) 76%)',
          }}
        />

        {/* Top header bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pt-4 sm:pt-6">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#F4B942]/35 bg-[#F4B942]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#F4B942] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive 3D Scroll Table
            </p>
            <h3
              id="plating-showcase-title"
              className="font-editorial mt-2 text-2xl font-bold tracking-tight text-[#F6F2EC] sm:text-3xl"
            >
              Scroll down &amp; watch your meal{' '}
              <span className="text-[#F4B942]">land on the plate</span>
            </h3>
          </div>
          <div className="rounded-2xl border border-white/12 bg-[#1B1815]/85 px-4 py-2 text-xs font-semibold text-[#EAE2D6] shadow-sm backdrop-blur-md">
            <span className="font-bold text-[#F4B942]">{Math.round(effective * 100)}% plated</span>
            <span className="mx-2 text-white/25">|</span>
            <span>{phaseLabel}</span>
          </div>
        </div>

        {/* 3D Perspective Stage */}
        <div
          className="relative z-10 flex min-h-[26rem] flex-1 items-center justify-center sm:min-h-[32rem]"
          style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
        >
          {/* Floating sculpted obsidian-and-gold stoneware plate */}
          <div
            className="relative flex h-[22rem] w-[22rem] items-center justify-center rounded-full sm:h-[29rem] sm:w-[29rem]"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${plateTilt}deg) scale3d(${plateScale}, ${plateScale}, 1)`,
              background:
                'radial-gradient(circle at 42% 35%, #2D2924 0%, #1C1916 58%, #0E0D0B 100%)',
              boxShadow:
                '0 48px 90px -18px rgba(0, 0, 0, 0.78), 0 0 80px -24px rgba(244, 185, 66, 0.24), inset 0 4px 14px rgba(255,245,220,0.16), inset 0 -10px 24px rgba(0,0,0,0.65)',
              border: '8px solid rgba(244, 185, 66, 0.42)',
              transition: reducedMotion ? 'none' : 'transform 80ms linear',
            }}
          >
            {/* Inner gold rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full border border-[#F4B942]/30 sm:inset-8"
              style={{
                background:
                  'radial-gradient(circle at 45% 40%, #24211D 0%, #171513 72%, #100F0D 100%)',
                boxShadow: 'inset 0 8px 22px rgba(0, 0, 0, 0.55)',
              }}
            />

            {/* Subtle centerpiece emblem visible before dishes land */}
            <div
              className="pointer-events-none text-center transition-opacity duration-300"
              style={{ opacity: clamp01(1 - effective * 1.9) }}
            >
              <Utensils className="mx-auto h-7 w-7 text-[#F4B942]/75" aria-hidden="true" />
              <p className="mt-1.5 text-xs font-bold tracking-widest text-[#CFC5B8] uppercase">
                Scroll to serve
              </p>
            </div>

            {/* Flying 3D food medallions */}
            {FLYING_DISHES.map((dish, idx) => {
              const span = Math.max(0.05, dish.delayEnd - dish.delayStart);
              const rawT = clamp01((effective - dish.delayStart) / span);
              const t = easeOutBack(rawT);
              const arcLift = Math.sin(rawT * Math.PI) * 140;

              const x = dish.startX + (dish.endX - dish.startX) * t;
              const y = dish.startY + (dish.endY - dish.startY) * t - arcLift * 0.45;
              const z = dish.startZ * (1 - easeOutCubic(rawT)) + arcLift * 0.8 + idx * 4;
              const rx = dish.startRotX * (1 - easeOutCubic(rawT));
              const ry = dish.startRotY * (1 - easeOutCubic(rawT));
              const rz = dish.startRotZ + (dish.endRotZ - dish.startRotZ) * easeOutCubic(rawT);
              const scale = 0.72 + easeOutCubic(rawT) * 0.28;
              const opacity = rawT < 0.02 ? 0.35 : clamp01(0.35 + rawT * 1.6);

              return (
                <div
                  key={dish.id}
                  style={{
                    position: 'absolute',
                    transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
                    opacity,
                    zIndex: 10 + idx,
                    willChange: 'transform, opacity',
                  }}
                  className={`${dish.sizeClass} rounded-full border-2 border-[#F4B942]/75 bg-[#1B1815] p-0.5 shadow-[0_24px_42px_-10px_rgba(0,0,0,0.82)]`}
                >
                  <img
                    src={dish.image}
                    alt={dish.label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full rounded-full object-cover"
                  />
                  <span
                    className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-full border border-[#F4B942]/40 bg-[#0F0E0D]/92 px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#F4E3B6] shadow-sm backdrop-blur-xs"
                    style={{ opacity: clamp01((rawT - 0.65) * 3) }}
                  >
                    {dish.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom bar with progress + CTA */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-6">
          <div className="flex items-center gap-2 text-xs font-medium text-[#CFC5B8]">
            {effective < 0.92 ? (
              <>
                <ArrowDown className="h-4 w-4 animate-bounce text-[#F4B942]" aria-hidden="true" />
                <span>Keep scrolling to land every dish on the plate</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <span className="font-semibold text-[#6EE7B7]">
                  Full spread plated. Ready for transparent menu exploration.
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/genie"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#F4B942] px-4 py-2 text-xs font-bold text-[#141210] hover:bg-[#F7C965]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Meet Your Genie
            </Link>
            <Link
              to="/search"
              className="inline-flex min-h-10 items-center rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-[#F6F2EC] hover:border-[#F4B942]"
            >
              Explore Dishes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
