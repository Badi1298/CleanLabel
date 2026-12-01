import { Download } from "lucide-react";
import { INSTAGRAM_URL } from "#/components/landing/landing-data";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { InstagramIcon } from "#/components/ui/social-icons";
import { usePwaInstall } from "#/lib/pwa-install";
import { m } from "#/paraglide/messages.js";

export function FounderStorySection() {
	const { canInstall, isInstalling, triggerInstall } = usePwaInstall();

	const actionCards = [
		{
			id: "install",
			title: m.landing_organic_card1_title(),
			description: m.landing_organic_card1_desc(),
		},
		{
			id: "follow",
			title: m.landing_organic_card2_title(),
			description: m.landing_organic_card2_desc(),
		},
		{
			id: "share",
			title: m.landing_organic_card3_title(),
			description: m.landing_organic_card3_desc(),
		},
	];

	return (
		<section
			id="de-ce"
			aria-labelledby="founder-story-heading"
			className="scroll-mt-20 max-w-5xl mx-auto px-4 md:px-6 py-16 md:py-22 space-y-14"
		>
			<div className="max-w-3xl mx-auto text-center space-y-5">
				<h2
					id="founder-story-heading"
					className="display-title text-3xl sm:text-4xl font-bold tracking-tight text-[#1B4332] dark:text-[#FCE8C6] text-balance"
				>
					{m.landing_story_title()}
				</h2>
				<p className="text-base sm:text-lg leading-relaxed text-[#34413A] dark:text-[#B8C4BC] text-pretty">
					{m.landing_story_body()}
				</p>
			</div>

			<div className="rounded-3xl md:rounded-4xl bg-[#EFE7D6] dark:bg-[#121D17] border border-border/60 px-6 py-10 sm:px-10 sm:py-14 flex flex-col items-center text-center gap-8">
				<div className="max-w-2xl space-y-3.5">
					<h3 className="display-title text-2xl sm:text-3xl font-bold tracking-tight text-[#1B4332] dark:text-[#FCE8C6] text-balance">
						{m.landing_organic_title()}
					</h3>
					<p className="text-base sm:text-[17px] leading-relaxed text-[#34413A] dark:text-[#B8C4BC] text-pretty">
						{m.landing_organic_p1()}
					</p>
					<p className="text-base sm:text-[17px] leading-relaxed text-[#34413A] dark:text-[#B8C4BC] text-pretty">
						{m.landing_organic_p2()}
					</p>
				</div>

				<div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
					{actionCards.map((card) => (
						<Card
							key={card.id}
							className="rounded-2xl bg-[#f7f4ee] border-border p-6 gap-2 shadow-none"
						>
							<h4 className="text-lg font-bold text-foreground dark:text-[#FBF4E6]">
								{card.title}
							</h4>
							<p className="text-sm sm:text-[15px] text-[#4A554E] dark:text-[#B8C4BC] leading-relaxed">
								{card.description}
							</p>
						</Card>
					))}
				</div>

				<div className="flex flex-wrap items-center justify-center gap-3.5">
					{canInstall && (
						<Button
							type="button"
							aria-disabled={isInstalling || undefined}
							onClick={triggerInstall}
							className="h-auto min-h-12 px-7 py-3.5 rounded-full bg-[#1B4332] hover:bg-[#245540] dark:bg-[#D8AB54] dark:hover:bg-[#E2BA68] text-[#FCE8C6] dark:text-[#112A1F] text-sm sm:text-base font-extrabold shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] dark:focus-visible:outline-[#FCE8C6]"
						>
							<Download className="w-4 h-4 shrink-0" aria-hidden="true" />
							<span>
								{isInstalling
									? m.pwa_install_installing()
									: m.pwa_install_button()}
							</span>
						</Button>
					)}

					<Button
						asChild
						variant="outline"
						className="h-auto min-h-12 px-7 py-3.5 rounded-full border-2 border-[#1B4332] dark:border-[#D8AB54] bg-transparent dark:bg-transparent hover:bg-[#1B4332]/8 dark:hover:bg-[#D8AB54]/14 text-[#1B4332] dark:text-[#FCE8C6] hover:text-[#1B4332] dark:hover:text-[#FCE8C6] text-sm sm:text-base font-bold shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] dark:focus-visible:outline-[#FCE8C6]"
					>
						<a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
							<InstagramIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
							<span>{m.landing_organic_instagram_cta()}</span>
						</a>
					</Button>
				</div>
			</div>
		</section>
	);
}
