import React, { useState, useEffect } from 'react';

interface Slide {
  id: number;
  title: string;
  content: string;
  image_url?: string;
}

const highlightFallbackImage = 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=80';

const fallbackSlides: Slide[] = [
  {
    id: 1,
    title: 'Family Announcement',
    content: 'Join us for the annual family reunion this summer!',
    image_url: highlightFallbackImage
  },
  {
    id: 2,
    title: 'Upcoming Meeting',
    content: 'Monthly family meeting scheduled for next Saturday.',
    image_url: highlightFallbackImage
  },
  {
    id: 3,
    title: 'Important News',
    content: 'New family update added. Congratulations to everyone celebrating good news.',
    image_url: highlightFallbackImage
  },
  {
    id: 4,
    title: 'Featured Elder',
    content: 'Meet a beloved family elder and keeper of stories.',
    image_url: highlightFallbackImage
  }
];

const Highlights: React.FC = () => {
  const [slides, setSlides] = useState<Slide[]>(fallbackSlides);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const response = await fetch('/api/slides');
        if (!response.ok) return;
        const data = await response.json();
        const activeSlides = data.filter((slide: Slide & { is_active?: boolean }) => slide.is_active !== false);
        if (activeSlides.length > 0) {
          setSlides(activeSlides);
        }
      } catch (error) {
        console.error('Error fetching slides:', error);
      }
    };

    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="bg-[#f6f1e8] py-14">
      <div className="w-full">
        <div className="mx-auto mb-8 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Highlights</p>
          <h2 className="mt-2 text-4xl font-bold text-slate-950">Family Highlights</h2>
        </div>
        <div className="relative w-full overflow-hidden shadow-2xl">
          <div className="overflow-hidden">
            <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              {slides.map((slide) => (
                <div key={slide.id} className="min-w-full">
                  <div
                    className="relative min-h-[380px] bg-cover bg-center md:min-h-[520px]"
                    style={{ backgroundImage: `url(${slide.image_url || highlightFallbackImage}), url(${highlightFallbackImage})` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/45 to-emerald-950/70"></div>
                    <div className="relative mx-auto flex min-h-[360px] max-w-5xl flex-col items-center justify-center px-6 py-16 text-center text-white md:min-h-[460px]">
                      <h3 className="mb-4 text-4xl font-bold md:text-6xl">{slide.title}</h3>
                      <p className="max-w-3xl text-lg leading-relaxed text-slate-100 md:text-2xl">{slide.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-white backdrop-blur transition-all hover:bg-white/25"
          >
            ‹
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-white backdrop-blur transition-all hover:bg-white/25"
          >
            ›
          </button>
          <div className="absolute bottom-5 left-0 right-0 flex justify-center space-x-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-3 w-3 rounded-full transition-all ${index === currentSlide ? 'w-8 bg-amber-300' : 'bg-white/60'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Highlights;
