import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { CSSProperties } from "react";
import { getWhyCards } from "#/components/landing/landing-data";
import { useRevealOnScroll } from "#/components/landing/use-reveal-on-scroll";
import { WhyBenefitIcon } from "#/components/landing/why-icons";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { m } from "#/paraglide/messages.js";

export function WhySection() {
	const whyCards = getWhyCards();
	const { ref: headingRef, revealState: headingReveal } = useRevealOnScroll();
	const { ref: gridRef, revealState: gridReveal } = useRevealOnScroll();

	return (
		<section
			id="de-ce-pickitwell"
			aria-labelledby="why-heading"
			className="scroll-mt-20 bg-card dark:bg-[#121D17] border-y border-border py-16 md:py-24"
		>
			<div className="max-w-5xl mx-auto px-4 md:px-6">
				<div
					ref={headingRef}
					data-reveal={headingReveal}
					className="landing-reveal max-w-2xl mx-auto text-center"
				>
					<h2
						id="why-heading"
						className="display-title text-3xl sm:text-4xl md:text-[2.65rem] font-bold tracking-tight text-foreground dark:text-[#FBF4E6] text-balance"
					>
						{m.landing_why_title()}
					</h2>
					<p className="mt-3 text-sm sm:text-base text-muted-foreground font-medium text-pretty">
						{m.landing_why_subtitle()}
					</p>
				</div>

				<div
					ref={gridRef}
					data-reveal={gridReveal}
					className="landing-reveal-group mt-10 md:mt-12 grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6"
				>
					{whyCards.map((card, index) => (
						<div
							key={card.id}
							className="landing-reveal-item h-full"
							style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
						>
							<Card className="landing-card-hover h-full rounded-3xl bg-[#FBF4E6] dark:bg-[#19251E] border-[#E5DAC2] dark:border-border p-6 sm:p-7 gap-4 shadow-none">
								<article className="flex flex-col gap-4 h-full">
									<div className="text-[#A67C37] dark:text-[#D8AB54]">
										<WhyBenefitIcon
											iconKey={card.iconKey}
											className="w-8 h-8"
										/>
									</div>

									<div className="space-y-2 flex-1">
										<h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground dark:text-[#FBF4E6]">
											{card.title}
										</h3>
										<p className="text-sm sm:text-[15px] text-[#4A554E] dark:text-[#B8C4BC] leading-relaxed">
											{card.description}
										</p>
									</div>

									{card.hasMethodologyLink && (
										<div className="pt-1">
											<Button
												asChild
												variant="link"
												className="h-auto p-0 gap-1 text-xs font-bold text-[#2D5A44] dark:text-[#D8AB54] hover:text-[#1B4332] dark:hover:text-[#FCE8C6] underline underline-offset-4"
											>
												<Link to="/metodologie">
													<span>{m.landing_why_methodology_link()}</span>
													<ChevronRight
														className="w-3.5 h-3.5"
														aria-hidden="true"
													/>
												</Link>
											</Button>
										</div>
									)}
								</article>
							</Card>
						</div>
					))}
				</div>

				<p className="mt-8 max-w-3xl mx-auto text-center text-xs text-muted-foreground leading-relaxed">
					{m.landing_why_footnote()}
				</p>
			</div>
		</section>
	);
}
