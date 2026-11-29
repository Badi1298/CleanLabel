import { useEffect, useRef, useState } from "react";

export type RevealState = "idle" | "hidden" | "visible";

/**
 * Play-once scroll reveal hook that defaults to `"idle"` (visible on SSR and
 * initial paint) and only hides elements that start below the fold when motion
 * is allowed.
 */
export function useRevealOnScroll<
	T extends HTMLElement = HTMLDivElement,
>(options?: { threshold?: number; rootMargin?: string }) {
	const ref = useRef<T>(null);
	const [revealState, setRevealState] = useState<RevealState>("idle");
	const threshold = options?.threshold ?? 0.12;
	const rootMargin = options?.rootMargin ?? "0px 0px -40px 0px";

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		if (
			window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
			typeof IntersectionObserver === "undefined"
		) {
			return;
		}

		const rect = el.getBoundingClientRect();
		if (rect.top < window.innerHeight * 0.95) {
			return;
		}

		setRevealState("hidden");

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setRevealState("visible");
						observer.disconnect();
						break;
					}
				}
			},
			{ threshold, rootMargin },
		);

		observer.observe(el);

		return () => {
			observer.disconnect();
		};
	}, [threshold, rootMargin]);

	return { ref, revealState };
}
