"use client";

import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination, EffectFade } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const slides = [
  {
    title: "Fresh Products Delivered to your Door",
    text: "Get 20% off your first order",
    cta: "Shop Now",
    href: "/products",
    ctaColor: "text-brand-600",
    secondaryCta: "View Deals",
    secondaryHref: "/products",
    image: "/images/slide-1.jpg",
  },
  {
    title: "Premium Quality Guaranteed",
    text: "Fresh from farm to your table",
    cta: "Shop Now",
    href: "/products",
    ctaColor: "text-blue-600",
    secondaryCta: "Learn More",
    secondaryHref: "/categories",
    image: "/images/slide-1.jpg",
  },
  {
    title: "Fast & Free Delivery",
    text: "Same day delivery available",
    cta: "Order Now",
    href: "/products",
    ctaColor: "text-purple-600",
    secondaryCta: "Delivery Info",
    secondaryHref: "/products",
    image: "/images/slide-1.jpg",
  },
];

export default function HeroSlider() {
  return (
    <section className="relative">
      <Swiper
        modules={[Autoplay, Pagination, EffectFade, Navigation]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={{ prevEl: ".hero-prev", nextEl: ".hero-next" }}
        loop
        className="[&_.swiper-pagination-bullet-active]:!bg-white [--swiper-pagination-bottom:20px] [--swiper-pagination-bullet-inactive-color:#fff] [--swiper-pagination-bullet-inactive-opacity:0.55] [--swiper-pagination-color:#fff] [&_.swiper-pagination-bullet-active]:!w-8 [&_.swiper-pagination-bullet]:rounded-full [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300"
      >
        {slides.map((s, i) => (
          <SwiperSlide key={s.title}>
            <div className="relative flex min-h-[340px] items-center overflow-hidden sm:min-h-[400px]">
              <Image
                src={s.image}
                alt=""
                fill
                sizes="100vw"
                priority={i === 0}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-700/90 via-brand-600/80 to-brand-500/70" />

              <div className="relative mx-auto w-full max-w-[1536px] px-6 py-14 sm:px-20">
                <div className="max-w-md text-white">
                  <h2 className="max-w-[23rem] text-3xl font-bold leading-tight sm:text-[32px]">{s.title}</h2>
                  <p className="mt-3 text-base font-medium text-white/95">{s.text}</p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href={s.href}
                      className={`rounded-lg bg-white px-6 py-3 text-sm font-bold shadow-md transition-colors hover:bg-white/90 ${s.ctaColor}`}
                    >
                      {s.cta}
                    </Link>
                    <Link
                      href={s.secondaryHref}
                      className="rounded-lg border-2 border-white/70 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
                    >
                      {s.secondaryCta}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <button
        aria-label="Previous slide"
        className="hero-prev absolute left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-lg transition-colors hover:bg-brand-50 sm:grid"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        aria-label="Next slide"
        className="hero-next absolute right-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-lg transition-colors hover:bg-brand-50 sm:grid"
      >
        <ChevronRight size={22} />
      </button>
    </section>
  );
}