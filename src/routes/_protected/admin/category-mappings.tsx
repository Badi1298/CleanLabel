import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { PaginationState } from "@tanstack/react-table";
import {
	columnFilteringFeature,
	columnPinningFeature,
	columnSizingFeature,
	columnVisibilityFeature,
	createColumnHelper,
	globalFilteringFeature,
	rowPaginationFeature,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
	AdminDataTable,
	AdminTablePagination,
} from "#/components/admin/AdminDataTable";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { useDebounce } from "#/hooks/use-debounce";
import {
	categoriesQueryOptions,
	unmappedTagsQueryOptions,
} from "#/queries/category-queries";
import type { getUnmappedTags } from "#/server/category-functions";
import { mapOffTagToCategory } from "#/server/category-functions";

export const Route = createFileRoute("/_protected/admin/category-mappings")({
	component: RouteComponent,
	loader: async ({ context: { queryClient } }) => {
		await Promise.all([
			queryClient.query({
				...unmappedTagsQueryOptions({
					pageIndex: 0,
					pageSize: 10,
					globalFilter: "",
				}),
				staleTime: "static",
			}),
			queryClient.query({
				...categoriesQueryOptions({
					pageIndex: 0,
					pageSize: 1000,
					globalFilter: "",
				}),
				staleTime: "static",
			}),
		]);
	},
});

type UnmappedTagData = NonNullable<
	Awaited<ReturnType<typeof getUnmappedTags>>["data"]
>[0];

const EMPTY_TAGS: UnmappedTagData[] = [];

const features = tableFeatures({
	columnFilteringFeature,
	columnVisibilityFeature,
	columnPinningFeature,
	columnSizingFeature,
	globalFilteringFeature,
	rowPaginationFeature,
});
const columnHelper = createColumnHelper<typeof features, UnmappedTagData>();

function MappingRowActions({ tag }: { tag: string }) {
	const queryClient = useQueryClient();
	const mapTagFn = useServerFn(mapOffTagToCategory);
	const [selectedCategoryId, setSelectedCategoryId] = useState("");

	const { data: categoriesResult } = useQuery({
		...categoriesQueryOptions({
			pageIndex: 0,
			pageSize: 1000,
			globalFilter: "",
		}),
	});

	const handleMap = async () => {
		if (!selectedCategoryId) return;

		try {
			const res = await mapTagFn({
				data: { tag, categoryId: selectedCategoryId },
			});
			toast.success(`Mapped tag. Updated ${res.updatedCount} products.`);
			setSelectedCategoryId("");
			queryClient.invalidateQueries({ queryKey: ["unmappedTags"] });
			queryClient.invalidateQueries({ queryKey: ["searchResults"] });
			queryClient.invalidateQueries({ queryKey: ["allProducts"] });
			queryClient.invalidateQueries({ queryKey: ["homeData"] });
			queryClient.invalidateQueries({ queryKey: ["activeCategories"] });
			queryClient.invalidateQueries({ queryKey: ["categories"] });
		} catch (e) {
			toast.error("Failed to map tag");
		}
	};

	return (
		<div className="flex items-center justify-end gap-2">
			<Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
				<SelectTrigger className="w-44 sm:w-56">
					<SelectValue placeholder="Select category..." />
				</SelectTrigger>
				<SelectContent>
					{categoriesResult?.data.map((cat) => (
						<SelectItem key={cat.id} value={cat.id}>
							{cat.parentName ? `${cat.parentName} > ${cat.name}` : cat.name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			<Button onClick={handleMap} disabled={!selectedCategoryId}>
				Map
			</Button>
		</div>
	);
}

function RouteComponent() {
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 10,
	});
	const [searchInput, setSearchInput] = useState<string>("");
	const debouncedSearch = useDebounce(searchInput, 1000);

	const [prevSearch, setPrevSearch] = useState(debouncedSearch);
	if (debouncedSearch !== prevSearch) {
		setPrevSearch(debouncedSearch);
		setPagination((prev) =>
			prev.pageIndex !== 0 ? { ...prev, pageIndex: 0 } : prev,
		);
	}

	const queryArgs = useMemo(
		() => ({
			pageIndex: pagination.pageIndex,
			pageSize: pagination.pageSize,
			globalFilter: debouncedSearch,
		}),
		[pagination, debouncedSearch],
	);

	const { data: result } = useQuery({
		...unmappedTagsQueryOptions(queryArgs),
		placeholderData: keepPreviousData,
	});

	const columns = useMemo(
		() => [
			columnHelper.accessor("tag", {
				header: "OFF Tag",
				cell: (info) => (
					<span className="font-medium text-slate-900 dark:text-slate-100">
						{info.getValue()}
					</span>
				),
			}),
			columnHelper.accessor("occurrences", {
				header: "Occurrences",
				cell: (info) => (
					<span className="text-slate-500">{info.getValue()}</span>
				),
			}),
			columnHelper.display({
				id: "actions",
				size: 300,
				header: () => <div className="text-right">Map to Category</div>,
				enableHiding: false,
				cell: (info) => (
					<MappingRowActions
						key={info.row.original.tag}
						tag={info.row.original.tag}
					/>
				),
			}),
		],
		[],
	);

	const table = useTable<typeof features, UnmappedTagData>({
		features,
		data: result?.data ?? EMPTY_TAGS,
		columns: columns as any,
		initialState: {
			columnPinning: { start: [], end: ["actions"] },
		},
		state: {
			pagination,
			globalFilter: debouncedSearch,
		},
		getRowId: (row) => row.tag,
		rowCount: result?.rowCount ?? 0,
		manualPagination: true,
		manualFiltering: true,
		onPaginationChange: setPagination,
	});

	return (
		<div className="min-w-0 w-full p-4 md:p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
			<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
				<h1 className="text-2xl font-bold">Category Mappings (Admin Queue)</h1>
				<div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
					<div className="relative w-full sm:w-64">
						<Input
							type="text"
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
							className="bg-white dark:bg-slate-900"
							placeholder="Search tags..."
						/>
					</div>
				</div>
			</div>

			<AdminDataTable
				table={table}
				emptyMessage="No unmapped tags found."
				footer={
					<AdminTablePagination
						pageIndex={pagination.pageIndex}
						pageCount={table.getPageCount()}
						canPreviousPage={table.getCanPreviousPage()}
						canNextPage={table.getCanNextPage()}
						onPreviousPage={() => table.previousPage()}
						onNextPage={() => table.nextPage()}
					/>
				}
			/>
		</div>
	);
}
