import { Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Home, SearchX } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { m } from "#/paraglide/messages.js";

export function NotFound({ children }: { children?: React.ReactNode }) {
	const router = useRouter();

	return (
		<div className="flex h-dvh w-full flex-col items-center justify-center bg-background p-4 text-center">
			<Empty className="max-w-md flex-none p-0 md:p-0">
				<EmptyHeader>
					<EmptyMedia
						variant="icon"
						className="size-24 rounded-full bg-muted text-muted-foreground [&_svg:not([class*='size-'])]:size-12"
					>
						<SearchX aria-hidden="true" />
					</EmptyMedia>
					<EmptyTitle className="text-4xl font-bold tracking-tighter sm:text-5xl">
						<h1>404</h1>
					</EmptyTitle>
					<p className="text-xl font-medium text-foreground">
						{m.not_found_title()}
					</p>
					<EmptyDescription className="text-base text-muted-foreground">
						{children || m.not_found_description()}
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
						<Button
							type="button"
							variant="outline"
							className="gap-2"
							onClick={() => router.history.back()}
						>
							<ArrowLeft className="size-4" aria-hidden="true" />
							{m.not_found_go_back()}
						</Button>

						<Button asChild className="gap-2" variant="outline">
							<Link to="/">
								<Home className="size-4" aria-hidden="true" />
								{m.not_found_back_home()}
							</Link>
						</Button>
					</div>
				</EmptyContent>
			</Empty>
		</div>
	);
}
