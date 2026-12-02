import { CheckCircle2, Flag, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { Textarea } from "#/components/ui/textarea";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages.js";

function validateDetails(value: string): string | undefined {
	return value.trim().length === 0
		? m.report_dialog_details_required()
		: undefined;
}

function validateEmail(value: string): string | undefined {
	const trimmed = value.trim();
	if (trimmed === "") return undefined;
	return z.email().safeParse(trimmed).success
		? undefined
		: m.report_dialog_email_invalid();
}

export function ProductReportErrorDialog({
	open,
	onClose,
	productName,
	productBrand,
	defaultEmail,
}: {
	open: boolean;
	onClose: () => void;
	productName: string;
	productBrand?: string | null;
	defaultEmail?: string | null;
}) {
	const detailsRef = useRef<HTMLTextAreaElement>(null);
	const emailRef = useRef<HTMLInputElement>(null);
	const detailsId = useId();
	const detailsHelpId = useId();
	const detailsErrorId = useId();
	const emailId = useId();
	const emailErrorId = useId();

	const [details, setDetails] = useState("");
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [detailsTouched, setDetailsTouched] = useState(false);
	const [emailTouched, setEmailTouched] = useState(false);
	const [detailsError, setDetailsError] = useState<string | undefined>();
	const [emailError, setEmailError] = useState<string | undefined>();

	useEffect(() => {
		if (open) {
			setEmail((prev) => prev || defaultEmail || "");
		}
	}, [open, defaultEmail]);

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		e.stopPropagation();

		const nextDetailsError = validateDetails(details);
		const nextEmailError = validateEmail(email);

		setDetailsTouched(true);
		setEmailTouched(true);
		setDetailsError(nextDetailsError);
		setEmailError(nextEmailError);

		if (nextDetailsError) {
			detailsRef.current?.focus();
			return;
		}
		if (nextEmailError) {
			emailRef.current?.focus();
			return;
		}

		toast.success(m.report_dialog_success());
		setDetails("");
		setDetailsTouched(false);
		setDetailsError(undefined);
		setEmailTouched(false);
		setEmailError(undefined);
		onClose();
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) onClose();
			}}
		>
			<DialogContent
				showCloseButton={false}
				onOpenAutoFocus={(e) => {
					e.preventDefault();
					detailsRef.current?.focus();
				}}
				className="flex flex-col gap-0 p-0 w-[calc(100%-1.5rem)] max-w-lg sm:max-w-lg max-h-[90dvh] rounded-3xl border border-[#EAE4D7] dark:border-[#24362D] bg-white dark:bg-[#16221C] text-[#1B3328] dark:text-[#EDF2EE] shadow-2xl overflow-hidden"
			>
				<DialogHeader className="px-5 py-4 border-b border-[#EAE4D7] dark:border-[#24362D] bg-[#FAF8F5] dark:bg-[#131F19] flex-row items-start justify-between gap-3 text-left shrink-0">
					<div className="flex items-start gap-3 min-w-0">
						<span className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300/70 dark:border-amber-700/60 text-[#92400E] dark:text-amber-300 flex items-center justify-center shrink-0">
							<Flag className="w-4 h-4" aria-hidden="true" />
						</span>
						<div className="min-w-0">
							<DialogTitle className="text-base sm:text-lg font-extrabold tracking-tight text-[#1B3328] dark:text-[#FBF4E6] leading-snug">
								{m.report_dialog_title()}
							</DialogTitle>
							<DialogDescription className="text-xs text-[#5C665E] dark:text-[#9AA89E] mt-0.5">
								{m.report_dialog_subtitle()}
							</DialogDescription>
						</div>
					</div>

					<DialogClose asChild>
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label={m.common_close_dialog()}
							className="size-9 rounded-full bg-white dark:bg-[#1E2C25] border-[#EAE4D7] dark:border-[#2B3D33] text-[#5C665E] dark:text-[#9AA89E] hover:text-[#1B3328] dark:hover:text-[#EDF2EE] hover:border-[#2D5A44] hover:bg-white dark:hover:bg-[#1E2C25] shrink-0"
						>
							<X className="size-4" aria-hidden="true" />
						</Button>
					</DialogClose>
				</DialogHeader>

				<form
					noValidate
					onSubmit={handleSubmit}
					className="p-5 space-y-4 overflow-y-auto"
				>
					<div className="rounded-xl bg-[#FAF8F5] dark:bg-[#121D17] border border-[#EAE4D7] dark:border-[#24362D] px-3.5 py-2.5">
						<p className="text-[10px] font-bold uppercase tracking-wider text-[#5C665E] dark:text-[#9AA89E]">
							{m.report_dialog_product_label()}
						</p>
						<p className="text-xs sm:text-sm font-bold text-[#1B3328] dark:text-[#EDF2EE] mt-0.5">
							{productBrand ? `${productBrand} — ${productName}` : productName}
						</p>
					</div>

					<div className="space-y-1.5">
						<Label
							htmlFor={detailsId}
							className="block text-xs font-bold uppercase tracking-wider text-[#5C665E] dark:text-[#9AA89E] leading-normal"
						>
							{m.report_dialog_details_label()}{" "}
							<span aria-hidden="true" className="text-rose-600">
								*
							</span>
						</Label>
						<Textarea
							ref={detailsRef}
							id={detailsId}
							name="details"
							rows={4}
							required
							value={details}
							onChange={(e) => {
								const next = e.target.value;
								setDetails(next);
								if (detailsTouched && !validateDetails(next)) {
									setDetailsError(undefined);
								}
							}}
							onBlur={() => {
								if (detailsTouched || details.length > 0) {
									setDetailsTouched(true);
									setDetailsError(validateDetails(details));
								}
							}}
							aria-invalid={Boolean(detailsError)}
							aria-describedby={
								detailsError
									? `${detailsHelpId} ${detailsErrorId}`
									: detailsHelpId
							}
							placeholder={m.report_dialog_details_placeholder()}
							className={cn(
								"field-sizing-fixed min-h-24 w-full rounded-xl border bg-[#FAF8F5] dark:bg-[#121D17] px-3.5 py-2.5 text-base md:text-sm text-[#1B3328] dark:text-[#EDF2EE] placeholder:text-[#7D857E] shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] focus-visible:ring-0",
								detailsError
									? "border-rose-500 dark:border-rose-500"
									: "border-[#EAE4D7] dark:border-[#2B3D33]",
							)}
						/>
						<p
							id={detailsHelpId}
							className="text-[11px] text-[#5C665E] dark:text-[#9AA89E]"
						>
							{m.report_dialog_details_help()}
						</p>
						{detailsError && (
							<p
								id={detailsErrorId}
								role="alert"
								className="text-xs font-medium text-rose-700 dark:text-rose-300"
							>
								{detailsError}
							</p>
						)}
					</div>

					<div className="space-y-1.5">
						<Label
							htmlFor={emailId}
							className="block text-xs font-bold uppercase tracking-wider text-[#5C665E] dark:text-[#9AA89E] leading-normal"
						>
							{m.report_dialog_email_label()}
						</Label>
						<Input
							ref={emailRef}
							id={emailId}
							name="email"
							type="email"
							inputMode="email"
							autoComplete="email"
							autoCorrect="off"
							autoCapitalize="none"
							spellCheck={false}
							enterKeyHint="done"
							value={email}
							onChange={(e) => {
								const next = e.target.value;
								setEmail(next);
								if (emailTouched && !validateEmail(next)) {
									setEmailError(undefined);
								}
							}}
							onBlur={() => {
								if (emailTouched || email.trim().length > 0) {
									setEmailTouched(true);
									setEmailError(validateEmail(email));
								}
							}}
							aria-invalid={Boolean(emailError)}
							aria-describedby={emailError ? emailErrorId : undefined}
							placeholder={m.report_dialog_email_placeholder()}
							className={cn(
								"h-auto min-h-11 w-full rounded-xl border bg-[#FAF8F5] dark:bg-[#121D17] px-3.5 py-2 text-base md:text-sm text-[#1B3328] dark:text-[#EDF2EE] placeholder:text-[#7D857E] shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] focus-visible:ring-0",
								emailError
									? "border-rose-500 dark:border-rose-500"
									: "border-[#EAE4D7] dark:border-[#2B3D33]",
							)}
						/>
						{emailError && (
							<p
								id={emailErrorId}
								role="alert"
								className="text-xs font-medium text-rose-700 dark:text-rose-300"
							>
								{emailError}
							</p>
						)}
					</div>

					<DialogFooter className="pt-2 flex-row flex-wrap items-center justify-end gap-2 border-t border-[#F0EAE0] dark:border-[#22332A]">
						<DialogClose asChild>
							<Button
								type="button"
								variant="outline"
								className="h-auto min-h-10 px-4 py-2 rounded-full border-[#EAE4D7] dark:border-[#2B3D33] bg-white dark:bg-[#1E2C25] text-xs font-bold text-[#1B3328] dark:text-[#EDF2EE] hover:bg-[#F3EFE6] dark:hover:bg-[#24362D]"
							>
								{m.common_cancel()}
							</Button>
						</DialogClose>
						<Button
							type="submit"
							className="h-auto min-h-10 px-5 py-2 rounded-full bg-[#1B4332] hover:bg-[#245540] dark:bg-[#FCE8C6] dark:hover:bg-[#F7DDA9] text-[#FCE8C6] dark:text-[#1B3328] text-xs font-bold gap-1.5"
						>
							<CheckCircle2 className="size-4" aria-hidden="true" />
							<span>{m.report_dialog_submit()}</span>
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
