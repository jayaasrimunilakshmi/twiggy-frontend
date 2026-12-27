import { useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';

interface CinematicVideoProps {
  src: string;
  expectedFilename: string;
  poster: string;
  alt: string;
  lazy?: boolean;
  priority?: boolean;
  parallaxStrength?: number;
  className?: string;
  overlayClassName?: string;
  showPlaceholderBadge?: boolean;
}

export function CinematicVideo({
  src,
  expectedFilename,
  poster,
  alt,
  lazy = true,
  priority = false,
  parallaxStrength = 28,
  className = '',
  overlayClassName = 'bg-gradient-to-t from-[#0F0E0D] via-[#0F0E0D]/45 to-[#0F0E0D]/45',
  showPlaceholderBadge = true,
}: CinematicVideoProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(!lazy);
  const [videoReady, setVideoReady] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!lazy || inView) return;
    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy, inView]);

  // Verify the file is actually a video MIME response (prevents SPA 200 text/html fallback masquerading as a video)
  useEffect(() => {
    if (!inView || reducedMotion) return;
    let cancelled = false;
    fetch(src, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ct.startsWith('video/')) {
          setVideoReady(true);
          setVideoUnavailable(false);
        } else {
          setVideoReady(false);
          setVideoUnavailable(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setVideoReady(false);
          setVideoUnavailable(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [inView, reducedMotion, src]);

  useEffect(() => {
    if (reducedMotion || parallaxStrength === 0) return;
    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const centerDelta = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1, Math.min(1, centerDelta));
      setParallaxOffset(clamped * parallaxStrength);
    };
    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, parallaxStrength]);

  return (
    <div ref={wrapperRef} className={`relative overflow-hidden bg-[#0F0E0D] ${className}`}>
      <div
        className="absolute inset-0 h-[112%] w-full -top-[6%]"
        style={{
          transform: reducedMotion ? 'none' : `translate3d(0, ${parallaxOffset}px, 0)`,
          willChange: reducedMotion ? 'auto' : 'transform',
        }}
      >
        {videoReady && !reducedMotion ? (
          <video
            src={src}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload={lazy ? 'none' : 'metadata'}
            aria-label={alt}
            onError={() => {
              setVideoReady(false);
              setVideoUnavailable(true);
            }}
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src={poster}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${overlayClassName}`} />

      {showPlaceholderBadge && videoUnavailable && !videoReady && (
        <div
          className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#F4B942]/35 bg-[#0F0E0D]/75 px-3 py-1 text-[11px] font-medium text-[#F4E3B6] backdrop-blur-md"
          title={`Poster image active until public/assets/videos/${expectedFilename} is added`}
        >
          <Film className="h-3 w-3 text-[#F4B942]" aria-hidden="true" />
          <span>Poster preview · awaiting {expectedFilename}</span>
        </div>
      )}
    </div>
  );
}
