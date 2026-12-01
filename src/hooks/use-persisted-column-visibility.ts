import type { ColumnVisibilityState, Updater } from "@tanstack/react-table";
import { useCallback, useEffect, useState } from "react";

/**
 * SSR-safe hook that persists TanStack Table column visibility in localStorage.
 */
export function usePersistedColumnVisibility(
	storageKey: string,
	defaultVisibility: ColumnVisibilityState = {},
) {
	const [columnVisibility, setColumnVisibilityState] =
		useState<ColumnVisibilityState>(defaultVisibility);

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(storageKey);
			if (!raw) return;
			const parsed: unknown = JSON.parse(raw);
			if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
				const sanitized: ColumnVisibilityState = {};
				for (const [key, value] of Object.entries(parsed)) {
					if (typeof value === "boolean") {
						sanitized[key] = value;
					}
				}
				setColumnVisibilityState(sanitized);
			}
		} catch {
			// Ignore malformed or blocked storage entries
		}
	}, [storageKey]);

	const setColumnVisibility = useCallback(
		(updater: Updater<ColumnVisibilityState>) => {
			setColumnVisibilityState((prev) => {
				const next = typeof updater === "function" ? updater(prev) : updater;
				try {
					window.localStorage.setItem(storageKey, JSON.stringify(next));
				} catch {
					// Ignore storage quota or private browsing errors
				}
				return next;
			});
		},
		[storageKey],
	);

	return [columnVisibility, setColumnVisibility] as const;
}
