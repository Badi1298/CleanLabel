import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
	columnPinningFeature,
	columnSizingFeature,
	createColumnHelper,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AddStoreDialog } from "#/components/AddStoreDialog";
import {
	AdminDataTable,
	DeleteIconButton,
} from "#/components/admin/AdminDataTable";
import { Alert, AlertDescription } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Spinner } from "#/components/ui/spinner";
import {
	storeExclusiveProductsQueryOptions,
	storesQueryOptions,
} from "#/queries/store-queries";
import { deleteStore, type getStores } from "#/server/store-functions";

export const Route = createFileRoute("/_protected/admin/all-stores")({
	component: RouteComponent,
	loader: async ({ context: { queryClient } }) => {
		await queryClient.query({
			...storesQueryOptions(),
			staleTime: "static",
		});
	},
});

type StoreData = NonNullable<Awaited<ReturnType<typeof getStores>>>[0];

const EMPTY_STORES: StoreData[] = [];

const features = tableFeatures({
	columnPinningFeature,
	columnSizingFeature,
});
const columnHelper = createColumnHelper<typeof features, StoreData>();

function DeleteStoreDialog({
	store,
	isOpen,
	onOpenChange,
	onSuccess,
}: {
	store: { id: string; name: string } | null;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	onSuccess: () => void;
}) {
	const queryClient = useQueryClient();
	const deleteStoreFn = useServerFn(deleteStore);

	const { data: exclusiveProducts, isLoading } = useQuery(
		storeExclusiveProductsQueryOptions(store?.id),
	);

	const deleteMutation = useMutation({
		mutationFn: (id: string) => deleteStoreFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Store deleted successfully!");
			queryClient.invalidateQueries({ queryKey: ["stores"] });
			queryClient.invalidateQueries({ queryKey: ["searchResults"] });
			queryClient.invalidateQueries({ queryKey: ["homeData"] });
			queryClient.invalidateQueries({ queryKey: ["allProducts"] });
			queryClient.invalidateQueries({ queryKey: ["activeCategories"] });
			onOpenChange(false);
			onSuccess();
		},
		onError: (error: any) => {
			console.error(error);
			toast.error(error?.message || "Failed to delete store.");
		},
	});

	if (!store) return null;

	const hasExclusiveProducts = (exclusiveProducts?.length || 0) > 0;

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-md sm:max-w-lg">
				{isLoading ? (
					<div className="py-8 flex flex-col items-center justify-center gap-3">
						<Spinner
							className="size-8 text-emerald-600"
							aria-label="Checking store products"
						/>
						<p className="text-sm text-slate-500">Checking store products...</p>
					</div>
				) : hasExclusiveProducts ? (
					<>
						<DialogHeader>
							<div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-2">
								<AlertTriangle className="w-6 h-6" />
							</div>
							<DialogTitle className="text-xl">Cannot Delete Store</DialogTitle>
							<DialogDescription className="text-slate-600 dark:text-slate-300 pt-2">
								<strong>{store.name}</strong> cannot be deleted because{" "}
								<strong>{exclusiveProducts?.length}</strong> product
								{exclusiveProducts && exclusiveProducts.length > 1
									? "s are"
									: " is"}{" "}
								currently only available at this store.
							</DialogDescription>
						</DialogHeader>

						<Alert className="my-2 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-300">
							<AlertDescription className="text-xs text-amber-800 dark:text-amber-300">
								No product should remain without a store. Please reassign or add
								another store to these products before deleting this store:
							</AlertDescription>
						</Alert>

						<div className="max-h-56 overflow-y-auto space-y-2 pr-1 border border-slate-200 dark:border-slate-800 rounded-lg p-2 bg-slate-50 dark:bg-slate-900/50">
							{exclusiveProducts?.map((p) => (
								<div
									key={p.id}
									className="flex items-center justify-between p-2.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-xs gap-3"
								>
									<div className="min-w-0 flex-1">
										<p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
											{p.name}
										</p>
										<p className="text-xs text-slate-500 truncate">{p.brand}</p>
									</div>
									<Button
										asChild
										variant="ghost"
										size="sm"
										className="shrink-0 h-auto px-2.5 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
									>
										<Link
											to="/admin/add-product"
											search={{ productId: p.id }}
											target="_blank"
										>
											Edit{" "}
											<ExternalLink className="size-3" aria-hidden="true" />
										</Link>
									</Button>
								</div>
							))}
						</div>

						<DialogFooter className="mt-4">
							<Button
								variant="outline"
								onClick={() => onOpenChange(false)}
								className="w-full sm:w-auto"
							>
								Understood
							</Button>
						</DialogFooter>
					</>
				) : (
					<>
						<DialogHeader>
							<DialogTitle className="text-xl">
								Are you absolutely sure?
							</DialogTitle>
							<DialogDescription className="text-slate-600 dark:text-slate-300 pt-2">
								This will permanently delete the store{" "}
								<strong>{store.name}</strong>. No products will be left without
								a store.
							</DialogDescription>
						</DialogHeader>

						<DialogFooter className="mt-4">
							<Button
								variant="outline"
								onClick={() => onOpenChange(false)}
								disabled={deleteMutation.isPending}
							>
								Cancel
							</Button>
							<Button
								variant="destructive"
								onClick={() => deleteMutation.mutate(store.id)}
								disabled={deleteMutation.isPending}
							>
								{deleteMutation.isPending ? "Deleting..." : "Delete Store"}
							</Button>
						</DialogFooter>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}

function RouteComponent() {
	const [isOpen, setIsOpen] = useState(false);
	const [editingStore, setEditingStore] = useState<any>(null);
	const [deletingStore, setDeletingStore] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const { data: storesData, refetch } = useQuery(storesQueryOptions());

	const columns = useMemo(
		() => [
			columnHelper.accessor("name", {
				id: "name",
				header: "Name",
				cell: (info) => (
					<span className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
						{info.getValue()}
					</span>
				),
			}),
			columnHelper.accessor("logoUrl", {
				id: "logo",
				header: "Logo",
				cell: (info) => {
					const logoUrl = info.getValue();
					return logoUrl ? (
						<img
							src={logoUrl}
							alt={`${info.row.original.name} logo`}
							className="h-8 w-auto object-contain"
						/>
					) : (
						<span className="text-slate-400">-</span>
					);
				},
			}),
			columnHelper.display({
				id: "actions",
				size: 104,
				header: () => <div className="text-right">Actions</div>,
				cell: (info) => (
					<div className="flex justify-end items-center gap-1 whitespace-nowrap">
						<Button
							variant="ghost"
							size="sm"
							className="h-8 px-2.5"
							onClick={() => {
								setEditingStore(info.row.original);
								setIsOpen(true);
							}}
						>
							Edit
						</Button>
						<DeleteIconButton
							label="Delete store"
							onClick={() => setDeletingStore(info.row.original)}
						/>
					</div>
				),
			}),
		],
		[],
	);

	const table = useTable<typeof features, StoreData>({
		features,
		data: storesData ?? EMPTY_STORES,
		columns: columns as any,
		initialState: {
			columnPinning: { start: [], end: ["actions"] },
		},
		getRowId: (row) => row.id,
	});

	return (
		<div className="min-w-0 w-full p-4 md:p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
			<div className="flex justify-between items-center mb-6">
				<h1 className="text-2xl font-bold">Stores</h1>
				<AddStoreDialog
					trigger={
						<Button onClick={() => setEditingStore(null)}>Add Store</Button>
					}
					isOpen={isOpen}
					onOpenChange={(open) => {
						setIsOpen(open);
						if (!open) setEditingStore(null);
					}}
					storeToEdit={editingStore}
					onSuccess={refetch}
				/>
			</div>

			<DeleteStoreDialog
				store={deletingStore}
				isOpen={!!deletingStore}
				onOpenChange={(open) => {
					if (!open) setDeletingStore(null);
				}}
				onSuccess={refetch}
			/>

			<AdminDataTable table={table} emptyMessage="No stores found." />
		</div>
	);
}
