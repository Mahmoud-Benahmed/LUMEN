"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const campaigns = [
  { eyebrow: "THE NEW SEASON", title: "MOVE IN YOUR OWN DIRECTION.", cta: "Shop the collection" },
  { eyebrow: "MADE FOR EVERY DAY", title: "GOOD FORM. NO RULES. JUST YOU.", cta: "Explore new arrivals" },
  { eyebrow: "DRESS LIKE YOU MEAN IT", title: "BUILT TO BE WORN YOUR WAY.", cta: "Discover LUMEN" },
];

const marqueeWords = ["LUMEN", "GLOW", "RADIANCE", "BEAUTY", "ELEGANCE", "LIGHT"];

const products = [
  { name: "The Form Jacket", category: "Lightweight outerwear", price: "€129", tag: "NEW", image: "/images/men/the-form-jacket.jpg", alt: "The Form Jacket — black minimalist zip-up outerwear" },
  { name: "Everyday Trouser", category: "Relaxed tailoring", price: "€89", tag: "", image: "/images/men/everyday-trouser.jpg", alt: "Everyday Trouser — tailored stone chino trousers" },
  { name: "Studio Overshirt", category: "Cotton twill", price: "€110", tag: "NEW", image: "/images/men/studio-overshirt.jpg", alt: "Studio Overshirt — tan structured cotton-twill overshirt" },
  { name: "Transit Sneaker", category: "Low-profile leather", price: "€145", tag: "", image: "/images/transit-sneaker.jpg", alt: "Transit Sneaker — minimalist white low-profile leather sneakers" },
];

const tabs = {
  Story: "LUMEN began with a simple idea: getting dressed should feel like coming into your own. We make considered pieces for real life, designed to move with you and stay in rotation.",
  Mission: "To make everyday clothing with more intention — thoughtful in its construction, honest in its materials, and made to be worn on repeat.",
  Vision: "A wardrobe with less noise and more meaning. A future where personal style and responsible choices belong together.",
  Values: "Care over excess. Lasting quality over passing seasons. People and craft at the centre of every decision.",
};

type TabName = keyof typeof tabs;

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

const heroVideos = ["/videos/hero-1.mp4", "/videos/hero-2.mp4"];

function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prevVideoIndexRef = useRef(0);
  const [videoIndex, setVideoIndex] = useState(0);
  const [campaign, setCampaign] = useState(0);
  const [showPlayButton, setShowPlayButton] = useState(false);
  const [isHeroContentVisible, setIsHeroContentVisible] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure muted + playsInline are set on the DOM element for strict browser autoplay policies
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    let started = false;

    const syncHeroContentVisibility = () => {
      const hasDuration = Number.isFinite(video.duration) && video.duration > 0;
      setIsHeroContentVisible(!hasDuration || video.duration - video.currentTime > 3);
    };

    const handleEnded = () => {
      setVideoIndex((prev) => (prev + 1) % heroVideos.length);
    };

    video.addEventListener("timeupdate", syncHeroContentVisibility);
    video.addEventListener("seeked", syncHeroContentVisibility);
    video.addEventListener("loadedmetadata", syncHeroContentVisibility);
    video.addEventListener("ended", handleEnded);

    const startVideo = async (restart = false) => {
      if (started && !restart) return;
      started = true;
      if (restart) {
        video.pause();
        video.currentTime = 0;
      }
      try {
        await video.play();
        setShowPlayButton(false);
      } catch {
        setShowPlayButton(true);
      }
    };

    const handleSplashAnimationEnd = (event: AnimationEvent) => {
      if (event.target instanceof Element && event.target.matches(".splash")) {
        void startVideo(true);
      }
    };

    document.addEventListener("animationend", handleSplashAnimationEnd);

    let fallbackTimer: number | undefined;
    if (!document.querySelector(".splash") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void startVideo();
    } else {
      video.pause();
      // Guarantee video starts even if Splash unmounts before animationend fires
      fallbackTimer = window.setTimeout(() => {
        if (!started) void startVideo(true);
      }, 1550);
    }

    return () => {
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      document.removeEventListener("animationend", handleSplashAnimationEnd);
      video.removeEventListener("timeupdate", syncHeroContentVisibility);
      video.removeEventListener("seeked", syncHeroContentVisibility);
      video.removeEventListener("loadedmetadata", syncHeroContentVisibility);
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  useEffect(() => {
    if (prevVideoIndexRef.current === videoIndex) return;
    prevVideoIndexRef.current = videoIndex;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.load();
    void video.play().then(() => setShowPlayButton(false)).catch(() => setShowPlayButton(true));
  }, [videoIndex]);

  const handlePlayClick = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      await video.play();
      setShowPlayButton(false);
    } catch {
      setShowPlayButton(true);
    }
  };

  const chooseCampaign = (index: number) => {
    setCampaign(index);
    const video = videoRef.current;
    if (video?.duration) video.currentTime = video.duration * (index / campaigns.length);
  };

  return (
    <section aria-label="LUMEN seasonal campaign" className="hero relative isolate flex min-h-[85svh] items-end overflow-hidden bg-black md:min-h-[100svh]">
      <video ref={videoRef} src={heroVideos[videoIndex]} className="absolute inset-0 -z-20 size-full object-cover" autoPlay muted playsInline preload="auto" aria-label="LUMEN seasonal fashion campaign" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/25 to-black/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
      {showPlayButton && (
        <button type="button" onClick={handlePlayClick} className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          Play
        </button>
      )}
      <div aria-hidden={!isHeroContentVisible} inert={!isHeroContentVisible} className={`mx-auto flex w-full max-w-[1600px] flex-col justify-end px-5 pb-24 pt-32 transition-opacity duration-500 md:px-12 md:pb-24 md:pt-36 lg:px-20 ${isHeroContentVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <p className="mb-3 text-xs font-semibold tracking-[0.24em] text-white/75 md:text-sm">{campaigns[campaign].eyebrow}</p>
        <h1 className="max-w-2xl whitespace-normal font-display text-[clamp(1.5rem,4vw,2rem)] font-extrabold leading-tight tracking-[-0.03em] text-white">{campaigns[campaign].title}</h1>
        <Link href="/new-deals" className="mt-5 inline-flex w-fit items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-white/85 focus-visible:outline-white md:px-8">
          {campaigns[campaign].cta}<ArrowIcon />
        </Link>
      </div>
      <div className="absolute bottom-7 right-5 flex gap-2 md:bottom-10 md:right-12" role="group" aria-label="Choose campaign chapter">
        {campaigns.map((item, index) => (
          <button key={item.eyebrow} type="button" onClick={() => chooseCampaign(index)} aria-label={`Show campaign ${index + 1}: ${item.eyebrow}`} aria-pressed={campaign === index} className="group flex h-8 w-8 items-center sm:w-12 md:w-20">
            <span className="h-0.5 w-full overflow-hidden bg-white/45"><span className={`block h-full bg-white transition-all duration-500 ${campaign === index ? "w-full" : "w-0 group-hover:w-1/3"}`} /></span>
          </button>
        ))}
      </div>
      <span className="absolute bottom-9 left-5 text-[10px] font-medium uppercase tracking-[0.18em] text-white/70 md:left-12">Scroll to explore</span>
    </section>
  );
}

function Trending() {
  return (
    <section className="overflow-hidden pb-16 pt-0 md:pb-28 md:pt-0">
      <p className="sr-only">LUMEN — GLOW — RADIANCE — BEAUTY — ELEGANCE — LIGHT</p>
      <div aria-hidden="true" className="marquee-stage relative isolate overflow-hidden border-y border-white/10 py-5 md:py-7">
        <div className="marquee-track relative z-10 flex w-max items-center text-[clamp(3.25rem,15vw,13rem)] font-display font-extrabold leading-none tracking-[-0.055em]">
          {[0, 1].map((copy) => (
            <div key={copy} className="marquee-sequence flex shrink-0 items-center">
              {marqueeWords.map((word, index) => (
                <span key={`${copy}-${index}`} className={`marquee-word marquee-word-${index}`}>
                  <span>{word}</span><span className="marquee-separator">—</span>
                </span>
              ))}
            </div>
          ))}
        </div>
        <span className="marquee-streak marquee-streak-one" />
        <span className="marquee-streak marquee-streak-two" />
        <span className="marquee-particle marquee-particle-one" />
        <span className="marquee-particle marquee-particle-two" />
        <span className="marquee-particle marquee-particle-three" />
      </div>
      <div className="mx-auto mt-10 grid max-w-[1440px] gap-8 px-5 md:mt-20 md:grid-cols-[0.8fr_1.2fr] md:items-end md:gap-14 md:px-12 lg:px-20">
        <div className="flex flex-col items-start md:pb-10">
          <p className="eyebrow">01 / NOW IN ROTATION</p>
          <h2 className="mt-4 max-w-md font-display text-[clamp(2.75rem,8vw,4.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">NEW<br />TRENDS.</h2>
          <p className="mt-5 max-w-sm text-sm leading-6 text-mist md:text-base">A fresh point of view on the pieces you reach for, season after season.</p>
          <Link href="/new-deals" className="mt-8 inline-flex items-center gap-3 border-b border-white pb-2 text-sm font-semibold">Explore new arrivals <ArrowIcon /></Link>
        </div>
        <div className="trend-image relative aspect-[4/5] min-h-[360px] w-full overflow-hidden rounded-[1.5rem] bg-graphite sm:min-h-[480px] md:aspect-auto md:min-h-[640px] md:rounded-[2rem]">
          <Link href="/new-deals" aria-label="Shop Arc Relaxed Blazer in New Deals" className="block size-full focus-visible:outline-white" data-cursor="view">
            <Image
              src="/images/trend-editorial1.png"
              alt="Arc Relaxed Blazer — tailored plaid women's blazer"
              fill
              priority
              className="object-cover object-top"
              sizes="(max-width: 768px) 100vw, 60vw"
            />
          </Link>
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-black/45 p-4 text-white shadow-2xl backdrop-blur-xl md:inset-x-5 md:bottom-5 md:p-6">
            <Link href="/new-deals" className="min-w-0 flex-1 focus-visible:outline-white">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-white/65">THE NEW STANDARD</p>
              <h3 className="mt-1 truncate text-lg font-semibold md:text-xl">Arc Relaxed Blazer</h3>
              <p className="mt-1 text-sm text-white/75">€168 · Women · XS—XXL</p>
            </Link>
            <Link href="/new-deals" className="flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-bold text-black transition hover:bg-white/85 md:px-5">
              Shop now <ArrowIcon />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductRows() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-12 md:py-24 lg:px-20">
      <div className="mb-7 flex items-end justify-between gap-4 md:mb-10">
        <div><p className="eyebrow">BUILT FOR THE EVERYDAY</p><h2 className="mt-3 font-display text-4xl font-extrabold tracking-[-0.045em] md:text-6xl">THE LINEUP</h2></div>
        <Link href="/new-deals" className="hidden items-center gap-2 border-b border-white/50 pb-2 text-sm md:flex">View all <ArrowIcon /></Link>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-5">
        {products.map((product, index) => (
          <Link href="/new-deals" key={product.name} className="group min-w-0">
            <div className={`relative aspect-[4/5] overflow-hidden bg-graphite ${index % 2 === 0 ? "rounded-t-[40%]" : "rounded-t-[1.25rem]"}`}>
              <Image src={product.image} alt={product.alt} fill loading="lazy" className="object-cover object-center transition duration-700 group-hover:scale-105" sizes="(max-width: 768px) 50vw, 25vw" />
              {product.tag && <span className="absolute left-3 top-3 bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-black">{product.tag}</span>}
              <span className="absolute inset-x-2 bottom-2 translate-y-2 rounded-full bg-white px-3 py-3 text-center text-xs font-bold text-black opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">Discover the piece</span>
            </div>
            <div className="mt-3 flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-sm font-semibold md:text-base">{product.name}</h3><p className="mt-1 text-xs text-mist">{product.category}</p></div><span className="shrink-0 text-sm">{product.price}</span></div>
          </Link>
        ))}
      </div>
      <Link href="/new-deals" className="mx-auto mt-10 flex w-fit items-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition hover:border-white hover:bg-white hover:text-black">See more <ArrowIcon /></Link>
    </section>
  );
}

function AboutBrand() {
  const [activeTab, setActiveTab] = useState<TabName>("Story");
  const tabNames = Object.keys(tabs) as TabName[];
  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentTab: TabName) => {
    const currentIndex = tabNames.indexOf(currentTab);
    const nextIndex = event.key === "ArrowRight" ? (currentIndex + 1) % tabNames.length : event.key === "ArrowLeft" ? (currentIndex - 1 + tabNames.length) % tabNames.length : event.key === "Home" ? 0 : event.key === "End" ? tabNames.length - 1 : -1;
    if (nextIndex >= 0) {
      event.preventDefault();
      const nextTab = tabNames[nextIndex];
      setActiveTab(nextTab);
      document.getElementById(`tab-${nextTab.toLowerCase()}`)?.focus();
    }
  };
  return (
    <section id="about" className="mx-auto grid max-w-[1440px] gap-8 px-5 py-16 md:grid-cols-2 md:items-center md:gap-14 md:px-12 md:py-28 lg:px-20">
      <div className="relative min-h-[360px] overflow-hidden rounded-[1.5rem] bg-black md:min-h-[580px]">
        <Image src="/images/home/lumen-brand-mark.jpg" alt="LUMEN monogram logo" fill className="object-contain object-center p-6" sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
      <div className="py-2 md:py-10"><p className="eyebrow">DESIGNED TO LIVE IN</p><h2 className="mt-4 font-display text-5xl font-extrabold leading-[0.9] tracking-[-0.055em] md:text-7xl">ABOUT<br />THE BRAND.</h2>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-b border-white/15" role="tablist" aria-label="About LUMEN">
          {tabNames.map((tab) => <button key={tab} type="button" role="tab" id={`tab-${tab.toLowerCase()}`} tabIndex={activeTab === tab ? 0 : -1} aria-selected={activeTab === tab} aria-controls="brand-panel" onClick={() => setActiveTab(tab)} onKeyDown={(event) => handleTabKeyDown(event, tab)} className={`relative pb-3 text-sm transition ${activeTab === tab ? "text-white" : "text-mist hover:text-white"}`}><span>{tab}</span>{activeTab === tab && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-white" />}</button>)}
        </div>
        <p id="brand-panel" role="tabpanel" aria-labelledby={`tab-${activeTab.toLowerCase()}`} className="mt-5 max-w-xl text-sm leading-7 text-mist md:text-base">{tabs[activeTab]}</p>
        <Link href="/new-deals" className="mt-7 inline-flex items-center gap-3 text-sm font-semibold">Discover the collection <ArrowIcon /></Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  return <><Hero /><Trending /><ProductRows /><AboutBrand /></>;
}
