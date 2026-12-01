import { queryOptions } from "@tanstack/react-query";
import {
	getCategories,
	getCategory,
	getCategoryDeletionBlockers,
	getUnmappedTags,
} from "#/server/category-functions";

type CategoryQueryArgs = {
	pageIndex: number;
	pageSize: number;
	globalFilter?: string;
	kind?: "all" | "main" | "subcategory";
	parentId?: string;
};

type UnmappedTagQueryArgs = {
	pageIndex: number;
	pageSize: number;
	globalFilter?: string;
};

export const categoriesQueryOptions = (args: CategoryQueryArgs) =>
	queryOptions({
		queryKey: ["categories", args],
		queryFn: () => getCategories({ data: args }),
	});

export const categoryQueryOptions = (id: string) =>
	queryOptions({
		queryKey: ["categories", id],
		queryFn: () => getCategory({ data: { id } }),
	});

export const categoryDeletionBlockersQueryOptions = (
	categoryId?: string | null,
) =>
	queryOptions({
		queryKey: ["categoryDeletionBlockers", categoryId],
		queryFn: () =>
			categoryId
				? getCategoryDeletionBlockers({ data: { id: categoryId } })
				: Promise.resolve(null),
		enabled: !!categoryId,
		refetchOnMount: "always",
		refetchOnWindowFocus: true,
	});

export const unmappedTagsQueryOptions = (args: UnmappedTagQueryArgs) =>
	queryOptions({
		queryKey: ["unmappedTags", args],
		queryFn: () => getUnmappedTags({ data: args }),
	});
