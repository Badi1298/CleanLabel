import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { PaginationState } from "@tanstack/react-table";
import {
	columnFilteringFeature,
	columnVisibilityFeature,
	createColumnHelper,
	flexRender,
	globalFilteringFeature,
	rowPaginationFeature,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "#/components/ui/alert-dialog";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { useDebounce } from "#/hooks/use-debounce";
import { allProductsQueryOptions } from "#/queries/product-queries";
import { storesQueryOptions } from "#/queries/store-queries";
import { deleteProduct, type getAllProducts } from "#/server/product-functions";

export const Route = createFileRoute("/_protected/admin/all-products")({
	component: RouteComponent,
	loader: async ({ context: { queryClient } }) => {
		await Promise.all([
			queryClient.query({
				...allProductsQueryOptions({
					pageIndex: 0,
					pageSize: 10,
					globalFilter: "",
					statusFilter: "all",
					storeFilter: "all",
					additivesFilter: "all",
				}),
				staleTime: "static",
			}),
			queryClient.query({
				...storesQueryOptions(),
				staleTime: "static",
			}),
		]);
	},
});

type ProductData = NonNullable<
	Awaited<ReturnType<typeof getAllProducts>>["data"]
>[0];

const features = tableFeatures({
	columnFilteringFeature,
	globalFilteringFeature,
	columnVisibilityFeature,
	rowPaginationFeature,
});
const columnHelper = createColumnHelper<typeof features, ProductData>();

function RouteComponent() {
	const deleteProductFn = useServerFn(deleteProduct);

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
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [storeFilter, setStoreFilter] = useState<string>("all");
	const [additivesFilter, setAdditivesFilter] = useState<string>("all");
	const [columnVisibility, setColumnVisibility] = useState<
		Record<string, boolean>
	>({});

	const queryArgs = useMemo(
		() => ({
			pageIndex: pagination.pageIndex,
			pageSize: pagination.pageSize,
			globalFilter: debouncedSearch,
			statusFilter,
			storeFilter,
			additivesFilter,
		}),
		[pagination, debouncedSearch, statusFilter, storeFilter, additivesFilter],
	);

	const { data: result, refetch } = useQuery({
		...allProductsQueryOptions(queryArgs),
		placeholderData: keepPreviousData,
	});

	const { data: storesData } = useQuery(storesQueryOptions());

	const queryClient = useQueryClient();

	const deleteMutation = useMutation({
		mutationFn: (id: string) => deleteProductFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Product deleted successfully!");
			queryClient.invalidateQueries({ queryKey: ["allProducts"] });
			queryClient.invalidateQueries({ queryKey: ["homeData"] });
			queryClient.invalidateQueries({ queryKey: ["searchResults"] });
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: ["activeCategories"] });
			refetch();
		},
		onError: (error) => {
			console.error(error);
			toast.error("Failed to delete product.");
		},
	});

	const columns = useMemo(
		() => [
			columnHelper.accessor((row) => row.product.name, {
				id: "name",
				header: "Name",
				enableColumnFilter: false,
				enableHiding: false,
				cell: (info) => (
					<span className="font-medium text-slate-900 dark:text-slate-100">
						{info.getValue()}
					</span>
				),
			}),
			columnHelper.accessor((row) => row.categories, {
				id: "categories",
				header: "Categories",
				enableColumnFilter: false,
				cell: (info) => {
					const categories = info.getValue();
					if (!categories || categories.length === 0)
						return (
							<Badge
								variant="outline"
								className="font-normal text-xs whitespace-nowrap border-amber-400 dark:border-amber-700 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40"
							>
								No category
							</Badge>
						);

					const displayCategories = categories.slice(0, 2);
					const remainingCount = categories.length - 2;

					return (
						<div className="flex flex-wrap gap-1">
							{displayCategories.map((c) => (
								<Badge
									key={c.id}
									variant="secondary"
									className="font-normal text-xs whitespace-nowrap"
								>
									{c.name}
								</Badge>
							))}
							{remainingCount > 0 && (
								<Badge
									variant="outline"
									className="font-normal text-xs whitespace-nowrap text-slate-500"
								>
									+{remainingCount} more
								</Badge>
							)}
						</div>
					);
				},
			}),
			columnHelper.accessor((row) => row.stores, {
				id: "stores",
				header: "Stores",
				enableColumnFilter: false,
				cell: (info) => {
					const stores = info.getValue();
					if (!stores || stores.length === 0) {
						return (
							<Badge
								variant="outline"
								className="font-normal text-xs whitespace-nowrap border-amber-400 dark:border-amber-700 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40"
							>
								No store
							</Badge>
						);
					}

					const displayStores = stores.slice(0, 2);
					const remainingCount = stores.length - 2;

					return (
						<div className="flex flex-wrap gap-1">
							{displayStores.map((s) => (
								<Badge
									key={s.id}
									variant="secondary"
									className="font-normal text-xs whitespace-nowrap"
								>
									{s.name}
								</Badge>
							))}
							{remainingCount > 0 && (
								<Badge
									variant="outline"
									className="font-normal text-xs whitespace-nowrap text-slate-500"
								>
									+{remainingCount} more
								</Badge>
							)}
						</div>
					);
				},
			}),
			columnHelper.accessor((row) => row.product.status, {
				id: "status",
				header: "Status",
				enableColumnFilter: false,
				cell: (info) => {
					const status = info.getValue();
					return (
						<Badge
							variant={
								status === "rejected"
									? "destructive"
									: status === "approved"
										? "default"
										: "secondary"
							}
						>
							{status.replace("_", " ")}
						</Badge>
					);
				},
			}),
			columnHelper.accessor((row) => row.product.highlightedAdditives, {
				id: "additives",
				header: "Additives",
				enableColumnFilter: false,
				cell: (info) => {
					const marked = info.getValue();
					if (marked == null) {
						return (
							<Badge
								variant="outline"
								className="font-normal text-xs whitespace-nowrap border-amber-400 dark:border-amber-700 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40"
							>
								Unreviewed
							</Badge>
						);
					}
					if (marked.length === 0) {
						return (
							<Badge
								variant="outline"
								className="font-normal text-xs whitespace-nowrap border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40"
							>
								0 marked
							</Badge>
						);
					}
					return (
						<Badge
							variant="outline"
							className="font-medium text-xs whitespace-nowrap border-amber-400/80 dark:border-amber-700 text-amber-900 dark:text-amber-200 bg-amber-100/80 dark:bg-amber-950/60"
						>
							{marked.length} marked
						</Badge>
					);
				},
			}),
			columnHelper.accessor((row) => row.product.createdAt, {
				id: "date",
				header: "Date Added",
				enableColumnFilter: false,
				cell: (info) => {
					const date = new Date(info.getValue());
					return date.toLocaleDateString("en-US");
				},
			}),
			columnHelper.display({
				id: "actions",
				header: () => <div className="text-right">Actions</div>,
				enableColumnFilter: false,
				enableHiding: false,
				cell: (info) => (
					<div className="flex justify-end items-center gap-2">
						<Link
							to="/admin/add-product"
							search={{ productId: info.row.original.product.id }}
							className="text-sm font-medium hover:underline flex items-center justify-center h-8 px-3"
						>
							Review
						</Link>
						<AlertDialog>
							<AlertDialogTrigger asChild>
								<Button
									variant="ghost"
									size="sm"
									className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
								>
									Delete
								</Button>
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
									<AlertDialogDescription>
										This action cannot be undone. This will permanently delete
										the product.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Cancel</AlertDialogCancel>
									<AlertDialogAction
										onClick={() =>
											deleteMutation.mutate(info.row.original.product.id)
										}
									>
										Delete
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					</div>
				),
			}),
		],
		[deleteMutation.mutate],
	);

	const table = useTable<typeof features, ProductData>({
		features,
		data: result?.data ?? [],
		columns: columns as any,
		state: {
			pagination,
			globalFilter: debouncedSearch,
			columnVisibility,
		},
		rowCount: result?.rowCount ?? 0,
		manualPagination: true,
		manualFiltering: true,
		onPaginationChange: setPagination,
		onColumnVisibilityChange: setColumnVisibility,
	});

	return (
		<div className="min-w-0 w-full p-4 md:p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
			<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
					<div className="relative w-full sm:w-64">
						<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
							<Search className="h-4 w-4" />
						</div>
						<Input
							type="text"
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
							className="pl-9 bg-white dark:bg-slate-900"
							placeholder="Search products or brands..."
						/>
					</div>

					<div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg self-start">
						{["all", "approved", "pending_review", "rejected"].map((status) => (
							<Button
								key={status}
								variant={statusFilter === status ? "default" : "ghost"}
								size="sm"
								onClick={() => {
									setStatusFilter(status);
									setPagination((prev) => ({ ...prev, pageIndex: 0 }));
								}}
								className="h-7 text-xs px-3 font-medium transition-all cursor-pointer"
							>
								{status === "all"
									? "ALL"
									: status.replace("_", " ").toUpperCase()}
							</Button>
						))}
					</div>

					<Select
						value={storeFilter}
						onValueChange={(val) => {
							setStoreFilter(val);
							setPagination((prev) => ({ ...prev, pageIndex: 0 }));
						}}
					>
						<SelectTrigger className="w-full sm:w-44 h-9 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
							<SelectValue placeholder="All Stores" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Stores</SelectItem>
							<SelectItem
								value="missing"
								className="text-amber-600 dark:text-amber-400 font-medium"
							>
								⚠️ Missing Store
							</SelectItem>
							{storesData?.map((store) => (
								<SelectItem key={store.id} value={store.id}>
									{store.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select
						value={additivesFilter}
						onValueChange={(val) => {
							setAdditivesFilter(val);
							setPagination((prev) => ({ ...prev, pageIndex: 0 }));
						}}
					>
						<SelectTrigger
							aria-label="Filter by additive review status"
							className="w-full sm:w-44 h-9 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
						>
							<SelectValue placeholder="All Additives" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Additives</SelectItem>
							<SelectItem value="unreviewed">Needs Review</SelectItem>
							<SelectItem value="reviewed">Reviewed</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<div className="flex items-center gap-4">
					<span className="text-sm font-medium text-slate-500 dark:text-slate-400 tracking-wider">
						{result?.rowCount ?? 0} ROWS
					</span>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								className="ml-auto flex items-center gap-2"
							>
								Columns
								<ChevronDown className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							{table
								.getAllLeafColumns()
								.filter((column) => column.getCanHide())
								.map((column) => {
									return (
										<DropdownMenuCheckboxItem
											key={column.id}
											className="capitalize"
											checked={column.getIsVisible()}
											onCheckedChange={(value) =>
												column.toggleVisibility(!!value)
											}
										>
											{column.id}
										</DropdownMenuCheckboxItem>
									);
								})}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			<div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full min-w-200 text-sm text-left">
						<thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
							{table.getHeaderGroups().map((headerGroup) => (
								<tr key={headerGroup.id}>
									{headerGroup.headers.map((header) => {
										const widthClass =
											{
												name: "w-[26%]",
												categories: "w-[18%]",
												stores: "w-[16%]",
												status: "w-[10%]",
												additives: "w-[10%]",
												date: "w-[10%]",
												actions: "w-[10%]",
											}[header.id] || "";
										return (
											<th
												key={header.id}
												className={`px-6 py-4 font-medium ${widthClass}`}
											>
												{header.isPlaceholder
													? null
													: flexRender(
															header.column.columnDef.header,
															header.getContext(),
														)}
											</th>
										);
									})}
								</tr>
							))}
						</thead>
						<tbody className="divide-y divide-slate-200 dark:divide-slate-800">
							{table.getRowModel().rows.length > 0 ? (
								table.getRowModel().rows.map((row) => (
									<tr
										key={row.id}
										className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
									>
										{row.getVisibleCells().map((cell: any) => (
											<td key={cell.id} className="px-6 py-4 whitespace-nowrap">
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</td>
										))}
									</tr>
								))
							) : (
								<tr>
									<td
										colSpan={columns.length}
										className="px-6 py-12 text-center text-slate-500 dark:text-slate-400"
									>
										No products waiting for review.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
				<div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 gap-4">
					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => table.previousPage()}
							disabled={!table.getCanPreviousPage()}
						>
							Prev
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => table.nextPage()}
							disabled={!table.getCanNextPage()}
						>
							Next
						</Button>
					</div>
					<span className="text-sm font-medium text-slate-500 dark:text-slate-400 tracking-wider">
						PAGE {pagination.pageIndex + 1} /{" "}
						{Math.max(1, table.getPageCount()).toLocaleString()}
					</span>
				</div>
			</div>
		</div>
	);
}
