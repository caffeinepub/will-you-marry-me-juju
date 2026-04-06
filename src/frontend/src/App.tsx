import { Compass, Heart, Menu, Star, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/* ───────────────────────────────────────────────
   Types
─────────────────────────────────────────────── */
interface StarDot {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: number;
  delay: number;
  gold?: boolean;
}

interface ConfettiParticle {
  id: number;
  left: string;
  bottom: string;
  size: number;
  duration: number;
  delay: number;
  color: string;
  shape: "circle" | "heart";
}

/* ───────────────────────────────────────────────
   Helpers
─────────────────────────────────────────────── */
function generateStars(count: number, goldFraction = 0.2): StarDot[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 3 + 1.5,
    delay: Math.random() * 4,
    gold: Math.random() < goldFraction,
  }));
}

function generateConfetti(count: number): ConfettiParticle[] {
  const colors = [
    "oklch(0.75 0.07 28)",
    "oklch(0.88 0.048 18)",
    "oklch(0.52 0.08 10)",
    "oklch(0.72 0.12 350)",
    "oklch(0.85 0.09 45)",
    "oklch(0.92 0.05 80)",
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    bottom: `${Math.random() * 40 + 30}%`,
    size: Math.random() * 12 + 8,
    duration: Math.random() * 1.2 + 1.2,
    delay: Math.random() * 0.8,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: Math.random() > 0.4 ? "circle" : "heart",
  }));
}

/* ───────────────────────────────────────────────
   Custom hooks
─────────────────────────────────────────────── */
function useRevealOnScroll() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            const children = entry.target.querySelectorAll(".reveal-child");
            let idx = 0;
            for (const child of Array.from(children)) {
              const delay = idx * 120;
              setTimeout(() => child.classList.add("visible"), delay);
              idx++;
            }
          }
        }
      },
      { threshold: 0.12 },
    );

    const elements = document.querySelectorAll(".reveal");
    for (const el of Array.from(elements)) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);
}

/* ───────────────────────────────────────────────
   Sub-components
─────────────────────────────────────────────── */

// Star field overlay
function StarField({ stars }: { stars: StarDot[] }) {
  return (
    <>
      {stars.map((s) => (
        <span
          key={s.id}
          className={s.gold ? "star-gold" : "star"}
          style={
            {
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              "--duration": `${s.duration}s`,
              "--delay": `${s.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}

// Navigation
function Nav({ navVisible }: { navVisible: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = useCallback((id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const navLinks = [
    { label: "Our Story", id: "our-story" },
    { label: "Love Letter", id: "love-letter" },
    { label: "The Question", id: "the-question" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        navVisible ? "nav-visible" : "nav-hidden"
      }`}
      style={{
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid oklch(0.92 0.02 15)",
        boxShadow: "0 2px 20px oklch(0.52 0.08 10 / 0.08)",
      }}
      data-ocid="nav.section"
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand */}
        <button
          type="button"
          className="font-serif tracking-[0.22em] text-xl font-bold"
          style={{ color: "oklch(0.28 0.06 320)" }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          data-ocid="nav.link"
        >
          JUJU
        </button>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className="font-sans text-sm tracking-wide transition-colors duration-200 hover:opacity-70"
              style={{ color: "oklch(0.38 0.05 20)" }}
              data-ocid="nav.link"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Monogram */}
        <div
          className="hidden md:flex items-center justify-center w-10 h-10 rounded-xl font-serif font-bold text-sm"
          style={{
            background: "oklch(0.96 0.02 15)",
            color: "oklch(0.52 0.08 10)",
            border: "1.5px solid oklch(0.86 0.04 15)",
          }}
        >
          J♥J
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="md:hidden p-2"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
          data-ocid="nav.toggle"
          style={{ color: "oklch(0.52 0.08 10)" }}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="md:hidden px-6 pb-4 flex flex-col gap-3"
          style={{ borderTop: "1px solid oklch(0.92 0.02 15)" }}
        >
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className="text-left font-sans text-sm py-2"
              style={{ color: "oklch(0.38 0.05 20)" }}
              data-ocid="nav.link"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

// Hero section
function Hero({ stars }: { stars: StarDot[] }) {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      data-ocid="hero.section"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/generated/hero-bg.dim_1600x900.jpg')",
        }}
      />
      {/* Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, oklch(0.18 0.04 320 / 0.45) 0%, oklch(0.22 0.06 315 / 0.55) 100%)",
        }}
      />

      {/* Star overlay */}
      <div className="absolute inset-0 overflow-hidden">
        <StarField stars={stars} />
      </div>

      {/* Floral corner decorations */}
      <img
        src="/assets/generated/floral-corner-transparent.dim_300x300.png"
        alt=""
        aria-hidden="true"
        className="absolute top-0 left-0 w-40 md:w-56 opacity-60"
        style={{ transform: "rotate(0deg)" }}
      />
      <img
        src="/assets/generated/floral-corner-transparent.dim_300x300.png"
        alt=""
        aria-hidden="true"
        className="absolute top-0 right-0 w-40 md:w-56 opacity-60"
        style={{ transform: "scaleX(-1)" }}
      />
      <img
        src="/assets/generated/floral-corner-transparent.dim_300x300.png"
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-40 md:w-56 opacity-50"
        style={{ transform: "scaleY(-1)" }}
      />
      <img
        src="/assets/generated/floral-corner-transparent.dim_300x300.png"
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 right-0 w-40 md:w-56 opacity-50"
        style={{ transform: "scale(-1,-1)" }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
        <p
          className="font-sans text-xs tracking-[0.35em] uppercase mb-6 opacity-90"
          style={{ color: "oklch(0.92 0.04 20)" }}
        >
          ✦ A love story ✦
        </p>

        <h1
          className="font-script mb-6 leading-none"
          style={{
            fontSize: "clamp(5rem, 14vw, 9rem)",
            color: "oklch(0.97 0.015 20)",
            textShadow:
              "0 2px 32px oklch(0.18 0.06 320 / 0.4), 0 0 60px oklch(0.88 0.06 20 / 0.25)",
          }}
        >
          Juhi
        </h1>

        <p
          className="font-serif text-lg md:text-xl mb-10 leading-relaxed max-w-md mx-auto"
          style={{
            color: "oklch(0.94 0.022 20)",
            textShadow: "0 1px 8px oklch(0.18 0.06 320 / 0.35)",
          }}
        >
          Every moment with you is my favorite moment.
        </p>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById("our-story")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-sans text-sm tracking-wide font-semibold transition-all duration-300 hover:scale-105 active:scale-95"
          style={{
            background: "oklch(0.72 0.065 12)",
            color: "white",
            boxShadow: "0 4px 24px oklch(0.52 0.08 10 / 0.4)",
          }}
          data-ocid="hero.primary_button"
        >
          Begin Our Story ✨
        </button>
      </div>

      {/* Scroll hint */}
      <div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-60"
        style={{ color: "white" }}
      >
        <span className="font-sans text-xs tracking-widest">scroll</span>
        <span className="text-lg">↓</span>
      </div>
    </section>
  );
}

// Timeline milestone
interface Milestone {
  num: number;
  icon: React.ReactNode;
  title: string;
  date: string;
  caption: string;
}

function TimelineItem({ m, flip }: { m: Milestone; flip: boolean }) {
  return (
    <div
      className={`reveal reveal-child flex flex-col md:flex-row items-center gap-6 md:gap-0 relative ${
        flip ? "md:flex-row-reverse" : ""
      }`}
      data-ocid={`story.item.${m.num}`}
    >
      {/* Content side */}
      <div
        className={`md:w-5/12 ${
          flip ? "md:pl-12" : "md:pr-12 md:text-right"
        } flex flex-col ${
          flip ? "items-start" : "items-start md:items-end"
        } gap-2`}
      >
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-sans tracking-wide"
          style={{
            background: "oklch(0.92 0.035 15)",
            color: "oklch(0.52 0.08 10)",
          }}
        >
          {m.icon}
          <span>{m.date}</span>
        </div>
        <h3
          className="font-serif text-xl md:text-2xl font-semibold"
          style={{ color: "oklch(0.28 0.06 320)" }}
        >
          {m.title}
        </h3>
        <p
          className="font-sans text-sm leading-relaxed max-w-xs"
          style={{ color: "oklch(0.42 0.04 20)" }}
        >
          {m.caption}
        </p>
      </div>

      {/* Center circle */}
      <div className="md:w-2/12 flex justify-center z-10">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center font-serif font-bold text-lg"
          style={{
            background: "oklch(0.72 0.065 12)",
            color: "white",
            boxShadow:
              "0 0 0 4px oklch(0.92 0.035 15), 0 4px 16px oklch(0.52 0.08 10 / 0.25)",
          }}
        >
          {m.num}
        </div>
      </div>

      {/* Empty right side for symmetry */}
      <div className="md:w-5/12" />
    </div>
  );
}

function OurStory() {
  const milestones: Milestone[] = [
    {
      num: 1,
      icon: <Heart size={12} />,
      title: "The Day We Met",
      date: "A beautiful day",
      caption:
        "The universe conspired to bring us together, and I knew right then.",
    },
    {
      num: 2,
      icon: <Star size={12} />,
      title: "Our First Adventure",
      date: "A perfect moment",
      caption:
        "We laughed, we got lost, and somehow found each other even more.",
    },
    {
      num: 3,
      icon: <Compass size={12} />,
      title: "When I Knew",
      date: "A quiet evening",
      caption:
        "I looked at you and thought: this is the person I want beside me always.",
    },
    {
      num: 4,
      icon: <span style={{ fontSize: "12px" }}>💍</span>,
      title: "Today",
      date: "Right now",
      caption: "Today I ask you the most important question of my life.",
    },
  ];

  return (
    <section
      id="our-story"
      className="py-24 px-4"
      style={{ background: "oklch(0.96 0.018 15)" }}
      data-ocid="story.section"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="reveal text-center mb-16">
          <p
            className="font-sans text-xs tracking-[0.3em] uppercase mb-3"
            style={{ color: "oklch(0.72 0.065 12)" }}
          >
            ✦ Chapter One ✦
          </p>
          <h2
            className="font-serif text-3xl md:text-4xl font-semibold"
            style={{ color: "oklch(0.28 0.06 320)" }}
          >
            Our Story
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-4"
            style={{ background: "oklch(0.72 0.065 12)" }}
          />
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line (desktop only) */}
          <div
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2"
            style={{ background: "oklch(0.86 0.04 15)" }}
          />

          <div className="flex flex-col gap-14">
            {milestones.map((m, i) => (
              <TimelineItem key={m.num} m={m} flip={i % 2 === 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LoveLetter() {
  return (
    <section
      id="love-letter"
      className="py-24 px-4"
      style={{ background: "white" }}
      data-ocid="letter.section"
    >
      <div className="max-w-3xl mx-auto">
        <div className="reveal text-center mb-12">
          <p
            className="font-sans text-xs tracking-[0.3em] uppercase mb-3"
            style={{ color: "oklch(0.72 0.065 12)" }}
          >
            ✦ Written with love ✦
          </p>
          <h2
            className="font-serif text-3xl md:text-4xl font-semibold"
            style={{ color: "oklch(0.28 0.06 320)" }}
          >
            My Love Letter to You
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-4"
            style={{ background: "oklch(0.72 0.065 12)" }}
          />
        </div>

        {/* Paper card */}
        <div
          className="reveal relative rounded-2xl px-8 md:px-16 py-12 md:py-16 overflow-hidden"
          style={{
            background: "oklch(0.99 0.005 20)",
            border: "1.5px solid oklch(0.88 0.03 15)",
            boxShadow: "0 8px 48px oklch(0.52 0.08 10 / 0.10)",
          }}
        >
          {/* Floral corners */}
          <img
            src="/assets/generated/floral-corner-transparent.dim_300x300.png"
            alt=""
            aria-hidden="true"
            className="absolute top-0 left-0 w-32 opacity-50 pointer-events-none"
            style={{ transform: "rotate(0deg)" }}
          />
          <img
            src="/assets/generated/floral-corner-transparent.dim_300x300.png"
            alt=""
            aria-hidden="true"
            className="absolute top-0 right-0 w-32 opacity-50 pointer-events-none"
            style={{ transform: "scaleX(-1)" }}
          />
          <img
            src="/assets/generated/floral-corner-transparent.dim_300x300.png"
            alt=""
            aria-hidden="true"
            className="absolute bottom-0 left-0 w-24 opacity-35 pointer-events-none"
            style={{ transform: "scaleY(-1)" }}
          />
          <img
            src="/assets/generated/floral-corner-transparent.dim_300x300.png"
            alt=""
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-24 opacity-35 pointer-events-none"
            style={{ transform: "scale(-1,-1)" }}
          />

          {/* Letter content */}
          <div
            className="relative z-10 font-serif leading-8 space-y-5"
            style={{
              color: "oklch(0.28 0.04 25)",
              fontSize: "1.05rem",
            }}
          >
            <p
              className="font-script text-2xl"
              style={{ color: "oklch(0.52 0.08 10)" }}
            >
              My Dearest Juju,
            </p>

            <p>
              From the moment you walked into my life, everything became
              brighter. You are my calm in every storm, my laughter in every
              quiet moment, my home wherever you are.
            </p>

            <p>
              You, Juhi, are the most extraordinary person I have ever known —
              your kindness, your warmth, the way your eyes light up when you
              laugh — it all makes me fall in love with you more every single
              day.
            </p>

            <p>
              I don&apos;t want to imagine a future without you in it. I want to
              wake up beside you, build a life with you, and love you through
              every season.
            </p>

            <p>
              With all my heart,{" "}
              <span
                className="font-script text-xl"
                style={{ color: "oklch(0.52 0.08 10)" }}
              >
                yours always.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TheQuestion({ stars }: { stars: StarDot[] }) {
  const [answered, setAnswered] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiParticle[]>([]);

  const handleYes = useCallback(() => {
    if (answered) return;
    setAnswered(true);
    setConfetti(generateConfetti(60));
    setTimeout(() => setConfetti([]), 4000);
  }, [answered]);

  return (
    <section
      id="the-question"
      className="relative py-24 px-4 min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.18 0.06 305) 0%, oklch(0.14 0.05 310) 100%)",
      }}
      data-ocid="question.section"
    >
      {/* Star field */}
      <div className="absolute inset-0 overflow-hidden">
        <StarField stars={stars} />
      </div>

      {/* Confetti */}
      {confetti.map((p) => (
        <div
          key={p.id}
          className="confetti-particle"
          style={
            {
              left: p.left,
              bottom: p.bottom,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: p.color,
              borderRadius: p.shape === "circle" ? "50%" : "0",
              "--duration": `${p.duration}s`,
              "--delay": `${p.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <div className="reveal">
          <p
            className="font-sans text-xs tracking-[0.3em] uppercase mb-4"
            style={{ color: "oklch(0.78 0.06 30)" }}
          >
            ✦ The Question ✦
          </p>

          <p
            className="font-serif text-base md:text-lg mb-8 leading-relaxed"
            style={{ color: "oklch(0.82 0.03 20)" }}
          >
            After all these moments, all these memories...
          </p>

          {/* Proposal card */}
          <div
            className="relative rounded-2xl px-8 md:px-12 py-10 mb-10 overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.22 0.06 310 / 0.92) 0%, oklch(0.18 0.07 300 / 0.96) 100%)",
              border: "1px solid oklch(0.75 0.07 28 / 0.3)",
              boxShadow:
                "0 0 60px oklch(0.75 0.07 28 / 0.15), 0 8px 40px oklch(0.14 0.05 310 / 0.6)",
            }}
          >
            {/* Corner florals */}
            <img
              src="/assets/generated/floral-corner-transparent.dim_300x300.png"
              alt=""
              aria-hidden="true"
              className="absolute top-0 left-0 w-24 opacity-30 pointer-events-none"
              style={{ transform: "rotate(0deg)" }}
            />
            <img
              src="/assets/generated/floral-corner-transparent.dim_300x300.png"
              alt=""
              aria-hidden="true"
              className="absolute top-0 right-0 w-24 opacity-30 pointer-events-none"
              style={{ transform: "scaleX(-1)" }}
            />

            {/* Ring */}
            <div className="flex justify-center mb-6">
              <img
                src="/assets/generated/ring-transparent.dim_400x400.png"
                alt="Diamond ring"
                className="w-32 h-32 md:w-40 md:h-40 ring-float object-contain"
                style={{
                  filter:
                    "drop-shadow(0 0 18px oklch(0.92 0.12 75 / 0.6)) drop-shadow(0 4px 12px oklch(0.14 0.05 310 / 0.5))",
                }}
              />
            </div>

            <h2
              className="font-script mb-4 leading-tight"
              style={{
                fontSize: "clamp(2rem, 6vw, 3.25rem)",
                color: "white",
                textShadow: "0 2px 20px oklch(0.75 0.07 28 / 0.5)",
              }}
            >
              Juhi, Will You Be My Everything?
            </h2>

            <p
              className="font-serif text-sm md:text-base mb-8"
              style={{ color: "oklch(0.82 0.035 20)" }}
            >
              <span className="heartbeat inline-block">♥</span> You are the love
              of my life{" "}
              <span
                className="heartbeat inline-block"
                style={{ animationDelay: "0.7s" }}
              >
                ♥
              </span>
            </p>

            {/* CTA */}
            {!answered ? (
              <button
                type="button"
                onClick={handleYes}
                className="pulse-ring inline-flex items-center gap-2 px-10 py-4 rounded-full font-sans font-semibold text-base transition-all duration-300 hover:scale-105 active:scale-95"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.75 0.07 28), oklch(0.68 0.09 14))",
                  color: "white",
                  boxShadow: "0 4px 28px oklch(0.75 0.07 28 / 0.45)",
                }}
                data-ocid="question.primary_button"
              >
                Yes! I will ❤️
              </button>
            ) : (
              <div className="space-y-3" data-ocid="question.success_state">
                <p
                  className="font-script text-3xl md:text-4xl"
                  style={{ color: "white" }}
                >
                  I love you so much, Juju!
                </p>
                <p className="text-3xl">💍🌸✨</p>
                <p
                  className="font-serif text-sm"
                  style={{ color: "oklch(0.82 0.05 20)" }}
                >
                  Forever and always. 🥹
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const href = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
    typeof window !== "undefined" ? window.location.hostname : "",
  )}`;
  return (
    <footer
      className="py-10 px-4 text-center"
      style={{
        background: "oklch(0.18 0.04 320)",
        borderTop: "1px solid oklch(0.28 0.05 315)",
      }}
      data-ocid="footer.section"
    >
      <p
        className="font-script text-2xl mb-2"
        style={{ color: "oklch(0.88 0.04 20)" }}
      >
        Created with all my love, for my Juju
      </p>
      <p
        className="font-sans text-xs tracking-wide"
        style={{ color: "oklch(0.62 0.03 20)" }}
      >
        © {year} ·{" "}
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:opacity-80 transition-opacity"
          style={{ color: "oklch(0.72 0.065 12)" }}
        >
          Built with love using caffeine.ai
        </a>
      </p>
    </footer>
  );
}

/* ───────────────────────────────────────────────
   Main App
─────────────────────────────────────────────── */
const heroStars = generateStars(55, 0.25);
const questionStars = generateStars(80, 0.3);

export default function App() {
  const [navVisible, setNavVisible] = useState(false);
  const lastScrollY = useRef(0);

  // Nav show/hide on scroll
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (y < 80) {
        setNavVisible(false);
      } else if (y < lastScrollY.current || y > 120) {
        setNavVisible(true);
      }
      lastScrollY.current = y;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll reveal
  useRevealOnScroll();

  // Update page title
  useEffect(() => {
    document.title = "Juhi, Will You Be My Everything? 💍";
    const existing = document.querySelector('meta[name="description"]');
    if (existing) {
      existing.setAttribute(
        "content",
        "A love story — a special proposal for my Juju.",
      );
    } else {
      const m = document.createElement("meta");
      m.name = "description";
      m.content = "A love story — a special proposal for my Juju.";
      document.head.appendChild(m);
    }
  }, []);

  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(0.96 0.018 15)" }}
    >
      <Nav navVisible={navVisible} />
      <main>
        <Hero stars={heroStars} />
        <OurStory />
        <LoveLetter />
        <TheQuestion stars={questionStars} />
      </main>
      <Footer />
    </div>
  );
}
