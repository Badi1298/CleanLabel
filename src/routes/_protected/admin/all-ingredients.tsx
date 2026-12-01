import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
	columnPinningFeature,
	columnSizingFeature,
	createColumnHelper,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AddIngredientDialog } from "#/components/AddIngredientDialog";
import {
	AdminDataTable,
	DeleteIconButton,
} from "#/components/admin/AdminDataTable";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { ingredientsQueryOptions } from "#/queries/ingredient-queries";
import {
	deleteIngredient,
	type getIngredients,
} from "#/server/ingredient-functions";

export const Route = createFileRoute("/_protected/admin/all-ingredients")({
	component: RouteComponent,
	loader: async ({ context: { queryClient } }) => {
		await queryClient.query({
			...ingredientsQueryOptions({
				pageIndex: 0,
				pageSize: 1000,
				globalFilter: "",
			}),
			staleTime: "static",
		});
	},
});

type IngredientData = NonNullable<
	Awaited<ReturnType<typeof getIngredients>>["data"]
>[0];

const EMPTY_INGREDIENTS: IngredientData[] = [];

const features = tableFeatures({
	columnPinningFeature,
	columnSizingFeature,
});
const columnHelper = createColumnHelper<typeof features, IngredientData>();

function RouteComponent() {
	const [isOpen, setIsOpen] = useState(false);
	const [editingIngredient, setEditingIngredient] = useState<any>(null);
	const [deletingIngredient, setDeletingIngredient] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const deleteIngredientFn = useServerFn(deleteIngredient);

	const { data: ingredientsData, refetch } = useQuery(
		ingredientsQueryOptions({
			pageIndex: 0,
			pageSize: 1000,
			globalFilter: "",
		}),
	);

	const queryClient = useQueryClient();

	const deleteMutation = useMutation({
		mutationFn: (id: string) => deleteIngredientFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Ingredient deleted successfully!");
			setDeletingIngredient(null);
			queryClient.invalidateQueries({ queryKey: ["ingredients"] });
			queryClient.invalidateQueries({ queryKey: ["searchResults"] });
			queryClient.invalidateQueries({ queryKey: ["allProducts"] });
			queryClient.invalidateQueries({ queryKey: ["homeData"] });
			refetch();
		},
		onError: (error) => {
			console.error(error);
			toast.error("Failed to delete ingredient.");
		},
	});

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
			columnHelper.accessor("description", {
				id: "description",
				header: "Description",
				cell: (info) => {
					const desc = info.getValue();
					if (!desc) return <span className="text-slate-400">-</span>;
					return (
						<Tooltip>
							<TooltipTrigger asChild>
								<span className="block max-w-xs sm:max-w-md truncate text-slate-600 dark:text-slate-300">
									{desc}
								</span>
							</TooltipTrigger>
							<TooltipContent className="max-w-sm">{desc}</TooltipContent>
						</Tooltip>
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
								setEditingIngredient(info.row.original);
								setIsOpen(true);
							}}
						>
							Edit
						</Button>
						<DeleteIconButton
							label="Delete ingredient"
							onClick={() =>
								setDeletingIngredient({
									id: info.row.original.id,
									name: info.row.original.name,
								})
							}
						/>
					</div>
				),
			}),
		],
		[],
	);

	const table = useTable<typeof features, IngredientData>({
		features,
		data: ingredientsData?.data ?? EMPTY_INGREDIENTS,
		columns: columns as any,
		initialState: {
			columnPinning: { start: [], end: ["actions"] },
		},
		getRowId: (row) => row.id,
	});

	return (
		<div className="min-w-0 w-full p-4 md:p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
			<div className="flex justify-between items-center mb-6">
				<h1 className="text-2xl font-bold">Ingredients</h1>
				<AddIngredientDialog
					trigger={
						<Button onClick={() => setEditingIngredient(null)}>
							Add Ingredient
						</Button>
					}
					isOpen={isOpen}
					onOpenChange={(open) => {
						setIsOpen(open);
						if (!open) setEditingIngredient(null);
					}}
					ingredientToEdit={editingIngredient}
					onSuccess={refetch}
				/>
			</div>

			<AdminDataTable table={table} emptyMessage="No ingredients found." />

			<AlertDialog
				open={!!deletingIngredient}
				onOpenChange={(open) => {
					if (!open) setDeletingIngredient(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete{" "}
							{deletingIngredient ? (
								<strong>{deletingIngredient.name}</strong>
							) : (
								"the ingredient"
							)}
							.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={deleteMutation.isPending}>
							Cancel
						</AlertDialogCancel>
						<AlertDialogAction
							disabled={deleteMutation.isPending}
							onClick={() => {
								if (deletingIngredient) {
									deleteMutation.mutate(deletingIngredient.id);
								}
							}}
						>
							{deleteMutation.isPending ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
