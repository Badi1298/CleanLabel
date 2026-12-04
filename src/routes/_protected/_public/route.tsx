import {
	createFileRoute,
	Link,
	Outlet,
	useRouteContext,
} from "@tanstack/react-router";
import { Heart, Home, Search, Store, User } from "lucide-react";
import { BrandLogo } from "#/components/brand-logo";
import { LanguageSwitcher } from "#/components/language-switcher";
import { Onboarding } from "#/components/Onboarding";
import { m } from "#/paraglide/messages.js";

export const Route = createFileRoute("/_protected/_public")({
	component: RouteComponent,
});

function getNavItems() {
	return [
		{ to: "/" as const, label: m.nav_home(), Icon: Home, exact: true },
		{
			to: "/search" as const,
			label: m.nav_search(),
			Icon: Search,
			exact: false,
		},
		{
			to: "/favorites" as const,
			label: m.nav_favorites(),
			Icon: Heart,
			exact: false,
		},
		{
			to: "/stores" as const,
			label: m.nav_stores(),
			Icon: Store,
			exact: false,
		},
		{
			to: "/profile" as const,
			label: m.nav_profile(),
			Icon: User,
			exact: false,
		},
	];
}

function RouteComponent() {
	const { session } = useRouteContext({ from: "/_protected" });
	const navItems = getNavItems();

	return (
		<div className="relative min-h-screen pb-(--mobile-nav-clearance) md:pb-10 bg-[#FAF8F5] dark:bg-[#0E1612] text-[#1B3328] dark:text-[#EDF2EE]">
			{/* Desktop & Tablet Slim Top Navigation */}
			<header className="hidden md:block sticky top-0 z-40 bg-[#1B4332]/95 dark:bg-[#112A1F]/95 backdrop-blur-md border-b border-[#FCE8C6]/12">
				<div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
					<Link
						to="/"
						className="inline-flex items-center rounded-lg px-0.5 py-0.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8AB54]"
					>
						<BrandLogo surface="dark" size="lg" />
					</Link>

					<div className="flex items-center gap-3">
						<nav
							aria-label={m.nav_primary_aria()}
							className="flex items-center gap-1.5"
						>
							{navItems.map(({ to, label, Icon, exact }) => (
								<Link
									key={to}
									to={to}
									activeOptions={{ exact }}
									className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8AB54]"
									inactiveProps={{
										className:
											"font-medium text-[#FCE8C6]/82 hover:text-[#FCE8C6] hover:bg-[#FBF4E6]/10",
									}}
									activeProps={{
										className:
											"bg-[#FBF4E6]/16 text-[#FCE8C6] font-semibold ring-1 ring-[#FCE8C6]/18 hover:bg-[#FBF4E6]/20",
									}}
								>
									<Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
									<span>{label}</span>
								</Link>
							))}
						</nav>

						<LanguageSwitcher surface="dark" isSignedIn />
					</div>
				</div>
			</header>

			<Onboarding user={session.user} />
			<Outlet />

			{/* Mobile Floating Pill Navigation */}
			<div className="md:hidden fixed inset-x-0 bottom-0 z-40 pointer-events-none pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] pb-(--mobile-nav-bottom-offset)">
				{/* Subtle bottom edge fade scrim behind the floating pill */}
				{/* <div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(var(--mobile-nav-height)+var(--mobile-nav-bottom-offset)+0.75rem)] bg-linear-to-t from-background via-background to-transparent"
				/> */}
				<nav
					aria-label={m.nav_mobile_aria()}
					className="relative pointer-events-auto max-w-md mx-auto grid grid-cols-5 items-center gap-0.5 p-1.5 min-h-(--mobile-nav-height) rounded-[28px] bg-[#FDFBF7]/92 supports-backdrop-filter:bg-[#FDFBF7]/84 dark:bg-[#131F19]/92 dark:supports-backdrop-filter:bg-[#131F19]/84 backdrop-blur-xl border border-[#EAE4D7]/90 dark:border-[#24362D]/90 shadow-[0_8px_28px_rgba(27,67,50,0.12),0_1px_3px_rgba(27,67,50,0.06)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45),0_1px_2px_rgba(0,0,0,0.3)]"
				>
					{navItems.map(({ to, label, Icon, exact }) => (
						<Link
							key={to}
							to={to}
							activeOptions={{ exact }}
							className="flex flex-col items-center justify-center gap-1 min-h-13 min-w-11 px-0.5 rounded-[22px] text-[#687069] dark:text-[#9AA89E] hover:text-[#1B4332] dark:hover:text-[#CBE3D4] select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] transition-[color,background-color,transform] duration-150 motion-safe:active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#6EC89A] forced-colors:border forced-colors:border-transparent"
							activeProps={{
								className:
									"bg-[#E3EDE7] dark:bg-[#1E3A2C] text-[#1B4332] dark:text-[#CBE3D4] font-semibold shadow-[inset_0_0_0_1px_rgba(27,67,50,0.06)] dark:shadow-[inset_0_0_0_1px_rgba(203,227,212,0.08)] forced-colors:border-[Highlight]",
							}}
						>
							{({ isActive }) => (
								<>
									<Icon
										className="w-5 h-5 shrink-0"
										strokeWidth={isActive ? 2.25 : 1.8}
										aria-hidden="true"
									/>
									<span className="text-[10.5px] leading-none tracking-tight whitespace-nowrap">
										{label}
									</span>
								</>
							)}
						</Link>
					))}
				</nav>
			</div>
		</div>
	);
}
