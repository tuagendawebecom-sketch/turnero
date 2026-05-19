"use client";

import {
  CSSProperties,
  ElementType,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

type RevealVariant = "fade-up" | "scale-in" | "fade";

type RevealOnScrollProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  style?: CSSProperties;
  once?: boolean;
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function RevealOnScroll({
  as: Tag = "div",
  children,
  className = "",
  variant = "fade-up",
  delay = 0,
  style,
  once = true,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    if (prefersReducedMotion()) {
      const frame = window.requestAnimationFrame(() => {
        setVisible(true);
      });

      return () => {
        window.cancelAnimationFrame(frame);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);

          if (once) {
            observer.unobserve(entry.target);
          }
        } else if (!once) {
          setVisible(false);
        }
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.16,
      }
    );

    const frame = window.requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      const startsInViewport =
        rect.top < window.innerHeight * 0.95 && rect.bottom > 0;

      setReady(true);
      setVisible(startsInViewport);
      observer.observe(element);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [once]);

  return (
    <Tag
      ref={ref}
      className={`reveal-on-scroll ${visible ? "is-visible" : ""} ${className}`}
      data-reveal-ready={ready ? "true" : "false"}
      data-reveal-variant={variant}
      style={{
        ...style,
        "--reveal-delay": `${delay}ms`,
      } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
