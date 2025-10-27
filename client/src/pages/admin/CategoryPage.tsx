import { Pagination, SearchBar } from "../../components/features/admin/Users/components";
import AddButton from "../../components/ui/AddButton/AddButton";
import CateTable from "../../components/features/admin/Category/components/CateTable/CateTable";
import ModalConfirmWarning from "../../components/ui/ModalConfirmWarning/ModalConfirmWarning";
import FormCategoryModal, { type FormCategoryPayload } from "../../components/forms/FormCategory";
import { useEffect, useMemo, useState } from "react";
import type { Category } from "../../types/category/categoryType";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import {
    createCategory,
    editCategory,
    fetchCategories,
    selectCategories,
    selectCategoryStatus,
    selectCategoryError,
    updateCategoryStatus,
} from "../../slices/admin/categorySlice";
import { uploadImageToCloudinary } from "../../services/cloudinary";

const ITEMS_PER_PAGE = 8;

const CategoryPage = () => {
    const dispatch = useAppDispatch();
    const categories = useAppSelector(selectCategories);
    const status = useAppSelector(selectCategoryStatus);
    const error = useAppSelector(selectCategoryError);

    const [query, setQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pendingCategory, setPendingCategory] = useState<Category | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [mutatingCategoryId, setMutatingCategoryId] = useState<string | null>(null);
    const [mutationError, setMutationError] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isFormSubmitting, setIsFormSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    useEffect(() => {
        if (status === "idle") {
            void dispatch(fetchCategories());
        }
    }, [dispatch, status]);

    const filteredCategories = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        if (!normalizedQuery) {
            return categories;
        }

        return categories.filter((category) =>
            category.name?.toLowerCase().includes(normalizedQuery)
        );
    }, [categories, query]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredCategories.length / ITEMS_PER_PAGE)
    );
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentCategories = filteredCategories.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [query]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handleRequestBlock = (category: Category) => {
        setMutationError(null);
        setPendingCategory(category);
        setIsConfirmOpen(true);
    };

    const handleCancelBlock = () => {
        setIsConfirmOpen(false);
        setPendingCategory(null);
        setMutatingCategoryId(null);
    };

    const handleConfirmBlock = async () => {
        if (!pendingCategory) {
            return;
        }

        setMutatingCategoryId(pendingCategory.id);
        setMutationError(null);

        try {
            await dispatch(
                updateCategoryStatus({
                    categoryId: pendingCategory.id,
                    action: "block",
                })
            ).unwrap();
            handleCancelBlock();
        } catch (err) {
            setMutationError(
                typeof err === "string"
                    ? err
                    : "Khong the cap nhat danh muc. Vui long thu lai."
            );
        } finally {
            setMutatingCategoryId(null);
        }
    };

    const handleUnblock = async (category: Category) => {
        setMutationError(null);
        setMutatingCategoryId(category.id);

        try {
            await dispatch(
                updateCategoryStatus({
                    categoryId: category.id,
                    action: "unblock",
                })
            ).unwrap();
        } catch (err) {
            setMutationError(
                typeof err === "string"
                    ? err
                    : "Khong the cap nhat danh muc. Vui long thu lai."
            );
        } finally {
            setMutatingCategoryId(null);
        }
    };

    const handleOpenCreateForm = () => {
        setFormError(null);
        setEditingCategory(null);
        setIsFormOpen(true);
    };

    const handleCloseCreateForm = () => {
        setIsFormOpen(false);
        setIsFormSubmitting(false);
        setFormError(null);
        setEditingCategory(null);
    };

    const handleEditCategory = (category: Category) => {
        setFormError(null);
        setEditingCategory(category);
        setIsFormOpen(true);
    };

    const handleSubmitCreateForm = async (payload: FormCategoryPayload) => {
        setFormError(null);
        setIsFormSubmitting(true);

        try {
            let imageUrl = editingCategory?.imageUrl ?? "";

            if (payload.image) {
                imageUrl = await uploadImageToCloudinary(payload.image);
            } else if (payload.removeImage) {
                imageUrl = "";
            }

            if (editingCategory) {
                await dispatch(
                    editCategory({
                        categoryId: editingCategory.id,
                        data: {
                            name: payload.name,
                            imageUrl,
                        },
                    })
                ).unwrap();
            } else {
                await dispatch(
                    createCategory({
                        name: payload.name,
                        imageUrl,
                    })
                ).unwrap();
            }

            handleCloseCreateForm();
        } catch (err) {
            setFormError(
                typeof err === "string"
                    ? err
                    : "Khong the luu danh muc. Vui long thu lai."
            );
        } finally {
            setIsFormSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="p-10">
                <div className="flex justify-between items-center mb-6">
                    <AddButton label="Add Category" onClick={handleOpenCreateForm} />
                    <SearchBar
                        value={query}
                        onChange={setQuery}
                        placeholder="Search category..."
                    />
                </div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                    {status === "loading" && (
                        <p className="text-sm text-slate-500 mb-4">
                            Dang tai du lieu danh muc...
                        </p>
                    )}
                    {status === "failed" && error && (
                        <p className="text-sm text-rose-500 mb-4">{error}</p>
                    )}
                    <CateTable
                        categories={currentCategories}
                        startIndex={startIndex}
                        isLoading={status === "loading"}
                        hasData={filteredCategories.length > 0}
                        onBlock={handleRequestBlock}
                        onUnblock={handleUnblock}
                        onEdit={handleEditCategory}
                        mutatingCategoryId={mutatingCategoryId}
                    />
                    {mutationError && (
                        <p className="mt-4 text-sm text-rose-500">{mutationError}</p>
                    )}
                </div>
                {totalPages > 1 && filteredCategories.length > 0 && (
                    <div className="mt-6 flex justify-end">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                )}
            </div>
            {isFormOpen && (
                <FormCategoryModal
                    onClose={handleCloseCreateForm}
                    onSubmit={handleSubmitCreateForm}
                    isSubmitting={isFormSubmitting}
                    initialName={editingCategory?.name ?? ""}
                    initialImageUrl={editingCategory?.imageUrl ?? ""}
                    errorMessage={formError}
                />
            )}
            {isConfirmOpen && pendingCategory && (
                <ModalConfirmWarning
                    title="Block category"
                    description={`Are you sure you want to block category "${pendingCategory.name}"?`}
                    confirmText="Block"
                    cancelText="Cancel"
                    onCancel={handleCancelBlock}
                    onConfirm={handleConfirmBlock}
                    confirmLoading={mutatingCategoryId === pendingCategory.id}
                />
            )}
        </div>
    );
};

export default CategoryPage;
