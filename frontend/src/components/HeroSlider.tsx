import React, { useEffect, useMemo, useRef, useState } from 'react';

type ImageFit = 'auto' | 'cover' | 'contain';

interface Slide {
  id: number;
  title: string;
  content?: string;
  image_url?: string;
  image_fit?: ImageFit;
  is_active?: boolean;
}

interface HeroSliderProps {
  slides?: Slide[];
  title?: string;
}

const fallbackImage = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=80';

const fallbackSlides: Slide[] = [
  {
    id: 1,
    title: 'Family Highlights',
    content: 'Stories, updates, and moments shared across the family network.',
    image_url: fallbackImage,
    image_fit: 'cover'
  }
];

const HeroSlider: React.FC<HeroSliderProps> = ({ slides: providedSlides, title = 'Family Highlights' }) => {
  const [fetchedSlides, setFetchedSlides] = useState<Slide[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [portraitImages, setPortraitImages] = useState<Record<number, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (providedSlides) return;

    const fetchSlides = async () => {
      try {
        const response = await fetch('/api/slides');
        if (!response.ok) return;
        const data = await response.json();
        const activeSlides = data.filter((slide: Slide) => slide.is_active !== false);
        setFetchedSlides(activeSlides);
      } catch (error) {
        console.error('Error fetching slides:', error);
      }
    };

    fetchSlides();
  }, [providedSlides]);

  const slides = useMemo(() => {
    const source = providedSlides || fetchedSlides;
    return source.length > 0 ? source : fallbackSlides;
  }, [providedSlides, fetchedSlides]);

  useEffect(() => {
    if (currentSlide >= slides.length) {
      setCurrentSlide(0);
    }
  }, [currentSlide, slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const goToSlide = (index: number) => setCurrentSlide(index);
  const nextSlide = () => setCurrentSlide((previous) => (previous + 1) % slides.length);
  const previousSlide = () => setCurrentSlide((previous) => (previous - 1 + slides.length) % slides.length);

  const getImageFit = (slide: Slide) => {
    if (slide.image_fit === 'cover' || slide.image_fit === 'contain') return slide.image_fit;
    return portraitImages[slide.id] ? 'contain' : 'cover';
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;

    const distance = touchStartX.current - (event.changedTouches[0]?.clientX ?? touchStartX.current);
    touchStartX.current = null;

    if (Math.abs(distance) < 45) return;
    if (distance > 0) nextSlide();
    else previousSlide();
  };

  return (
    <section className="bg-[#f6f1e8] py-10 sm:py-14">
      <div className="mx-auto mb-6 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Highlights</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">{title}</h2>
      </div>

      <div
        className="relative w-full overflow-hidden bg-emerald-950 shadow-2xl"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide) => {
            const fit = getImageFit(slide);
            const imageUrl = slide.image_url || fallbackImage;
            const isPortrait = portraitImages[slide.id];

            return (
              <div key={slide.id} className="min-w-full">
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-emerald-950 sm:aspect-[16/8] lg:aspect-[16/7]">
                  {fit === 'contain' && (
                    <div
                      className="absolute inset-0 scale-110 bg-cover bg-center opacity-30 blur-xl"
                      style={{ backgroundImage: `url(${imageUrl})` }}
                    />
                  )}
                  <img
                    src={imageUrl}
                    alt={slide.title}
                    onLoad={(event) => {
                      const image = event.currentTarget;
                      setPortraitImages((previous) => ({
                        ...previous,
                        [slide.id]: image.naturalHeight > image.naturalWidth
                      }));
                    }}
                    className={`relative h-full w-full transition-transform duration-700 ${
                      fit === 'contain' ? 'object-contain' : 'object-cover'
                    } ${isPortrait ? 'object-top' : 'object-center'}`}
                  />
                  <div className="absolute inset-0 bg-slate-950/55"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/75 via-slate-950/20 to-slate-950/30"></div>
                  <div className="absolute inset-0 flex items-center justify-center px-5 py-10 text-center text-white">
                    <div className="max-w-4xl">
                      <h3 className="text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">{slide.title}</h3>
                      {slide.content && (
                        <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-slate-100 sm:text-xl lg:text-2xl">
                          {slide.content}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/45 text-3xl leading-none text-white backdrop-blur transition hover:bg-slate-950/70 sm:left-5"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/45 text-3xl leading-none text-white backdrop-blur transition hover:bg-slate-950/70 sm:right-5"
            >
              ›
            </button>
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-3 rounded-full transition-all ${
                    index === currentSlide ? 'w-9 bg-amber-300' : 'w-3 bg-white/65 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default HeroSlider;
