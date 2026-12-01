import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { categoriesQueryOptions } from "#/queries/category-queries";
import { addCategory, updateCategory } from "#/server/category-functions";

export function AddCategoryDialog({
	trigger,
	categoryToEdit,
	isOpen,
	onOpenChange,
	onSuccess,
	mode = "any",
	defaultParentId,
}: {
	trigger?: React.ReactNode;
	categoryToEdit?: any;
	isOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	onSuccess?: () => void;
	mode?: "any" | "main" | "subcategory";
	defaultParentId?: string;
}) {
	const [internalOpen, setInternalOpen] = useState(false);
	const open = isOpen !== undefined ? isOpen : internalOpen;
	const setOpen = onOpenChange || setInternalOpen;
	const queryClient = useQueryClient();

	const isEditing = Boolean(categoryToEdit);
	const showParentSelector = isEditing || mode !== "main";
	const requireParent = !isEditing && mode === "subcategory";

	const [formData, setFormData] = useState({
		name: "",
		iconUrl: "",
		parentId: "",
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const { data: categoriesResult } = useQuery({
		...categoriesQueryOptions({
			pageIndex: 0,
			pageSize: 1000,
			globalFilter: "",
		}),
		enabled: open && showParentSelector,
	});
	const topLevelCategories =
		categoriesResult?.data.filter(
			(c) => !c.parentId && c.id !== categoryToEdit?.id,
		) || [];
	const hasSubcategories = Boolean(
		categoryToEdit &&
			((categoryToEdit.subcategoryCount ?? 0) > 0 ||
				categoriesResult?.data.some((c) => c.parentId === categoryToEdit.id)),
	);

	useEffect(() => {
		if (!open) {
			setFormData({ name: "", iconUrl: "", parentId: "" });
			return;
		}
		if (categoryToEdit) {
			setFormData({
				name: categoryToEdit.name || "",
				iconUrl: categoryToEdit.iconUrl || "",
				parentId: categoryToEdit.parentId || "",
			});
		} else {
			setFormData({
				name: "",
				iconUrl: "",
				parentId: mode === "subcategory" ? defaultParentId || "" : "",
			});
		}
	}, [categoryToEdit, open, mode, defaultParentId]);

	const addCategoryFn = useServerFn(addCategory);
	const updateCategoryFn = useServerFn(updateCategory);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (!formData.name.trim()) {
			toast.error("Name is required");
			return;
		}
		if (requireParent && !formData.parentId) {
			toast.error("Main Category is required");
			return;
		}

		setIsSubmitting(true);
		try {
			if (categoryToEdit) {
				await updateCategoryFn({
					data: {
						id: categoryToEdit.id,
						name: formData.name,
						iconUrl: formData.iconUrl || undefined,
						parentId: formData.parentId || null,
					},
				});
				toast.success("Category updated successfully!");
			} else {
				await addCategoryFn({
					data: {
						name: formData.name,
						iconUrl: formData.iconUrl || undefined,
						parentId:
							mode === "main" ? undefined : formData.parentId || undefined,
					},
				});
				toast.success(
					mode === "main"
						? "Main Category added successfully!"
						: mode === "subcategory"
							? "Subcategory added successfully!"
							: "Category added successfully!",
				);
			}
			setOpen(false);
			setFormData({ name: "", iconUrl: "", parentId: "" });
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({
				queryKey: ["categoryDeletionBlockers"],
			});
			queryClient.invalidateQueries({ queryKey: ["homeData"] });
			queryClient.invalidateQueries({ queryKey: ["activeCategories"] });
			queryClient.invalidateQueries({ queryKey: ["searchResults"] });
			queryClient.invalidateQueries({ queryKey: ["allProducts"] });
			if (onSuccess) onSuccess();
		} catch (error) {
			console.error(error);
			toast.error(
				error instanceof Error && error.message
					? error.message
					: categoryToEdit
						? "Failed to update category."
						: "Failed to add category.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	const dialogTitle = isEditing
		? categoryToEdit.parentId
			? "Edit Subcategory"
			: "Edit Main Category"
		: mode === "main"
			? "Add Main Category"
			: mode === "subcategory"
				? "Add Subcategory"
				: "Add Category";

	const nameLabel =
		!isEditing && mode === "main"
			? "Main Category Name"
			: !isEditing && mode === "subcategory"
				? "Subcategory Name"
				: "Category Name";

	const namePlaceholder =
		!isEditing && mode === "subcategory" ? "e.g. Chips" : "e.g. Snacks";

	const submitLabel = isSubmitting
		? "Saving..."
		: isEditing
			? "Save Changes"
			: mode === "main"
				? "Save Main Category"
				: mode === "subcategory"
					? "Save Subcategory"
					: "Save Category";

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{dialogTitle}</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="space-y-2">
						<Label>{nameLabel}</Label>
						<Input
							required
							value={formData.name}
							onChange={(e) =>
								setFormData({ ...formData, name: e.target.value })
							}
							placeholder={namePlaceholder}
						/>
					</div>
					<div className="space-y-2">
						<Label>Icon URL (optional)</Label>
						<Input
							value={formData.iconUrl}
							onChange={(e) =>
								setFormData({ ...formData, iconUrl: e.target.value })
							}
							placeholder="https://..."
						/>
					</div>
					{showParentSelector && (
						<div className="space-y-2">
							<Label>Main Category</Label>
							<Select
								disabled={hasSubcategories}
								value={formData.parentId || (requireParent ? "" : "none")}
								onValueChange={(val) =>
									setFormData({
										...formData,
										parentId: val === "none" ? "" : val,
									})
								}
							>
								<SelectTrigger>
									<SelectValue
										placeholder={
											requireParent
												? "Select a main category"
												: "Select main category"
										}
									/>
								</SelectTrigger>
								<SelectContent>
									{!requireParent && (
										<SelectItem value="none">None (Main Category)</SelectItem>
									)}
									{topLevelCategories.map((c) => (
										<SelectItem key={c.id} value={c.id}>
											{c.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{hasSubcategories && (
								<p className="text-xs text-muted-foreground">
									This Main Category has attached Subcategories and cannot be
									converted into a Subcategory until they are moved or deleted.
								</p>
							)}
						</div>
					)}
					<Button type="submit" className="w-full" disabled={isSubmitting}>
						{submitLabel}
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
