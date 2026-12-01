import { Card } from "#/components/ui/card";
import { m } from "#/paraglide/messages.js";

export function HowItWorksSection({
	mainCategoryCount,
}: {
	mainCategoryCount: number;
}) {
	const steps = [
		{
			number: 1,
			title: m.landing_step1_title(),
			description:
				mainCategoryCount > 0
					? m.landing_step1_description({ count: mainCategoryCount })
					: m.landing_step1_description_fallback(),
		},
		{
			number: 2,
			title: m.landing_step2_title(),
			description: m.landing_step2_description(),
		},
		{
			number: 3,
			title: m.landing_step3_title(),
			description: m.landing_step3_description(),
		},
	];

	return (
		<section
			id="cum-functioneaza"
			aria-labelledby="how-it-works-heading"
			className="scroll-mt-20 max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-22"
		>
			<div className="max-w-2xl space-y-3">
				<h2
					id="how-it-works-heading"
					className="display-title text-3xl sm:text-4xl md:text-[2.65rem] font-bold tracking-tight text-[#1B4332] dark:text-[#FCE8C6] text-balance"
				>
					{m.landing_how_title()}
				</h2>
				<p className="text-base sm:text-lg text-[#4A554E] dark:text-[#B8C4BC] font-medium leading-relaxed text-pretty">
					{m.landing_how_subtitle()}
				</p>
			</div>

			<div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
				{steps.map((step) => (
					<Card
						key={step.number}
						className="rounded-3xl bg-card border-border p-7 sm:p-8 gap-3.5 shadow-none"
					>
						<div
							aria-hidden="true"
							className="w-12 h-12 rounded-full bg-[#1B4332] dark:bg-[#234332] text-[#D8AB54] display-title font-bold text-xl flex items-center justify-center shrink-0"
						>
							{step.number}
						</div>
						<h3 className="text-xl font-bold tracking-tight text-foreground dark:text-[#FBF4E6]">
							{step.title}
						</h3>
						<p className="text-sm sm:text-base text-[#4A554E] dark:text-[#B8C4BC] leading-relaxed">
							{step.description}
						</p>
					</Card>
				))}
			</div>
		</section>
	);
}
