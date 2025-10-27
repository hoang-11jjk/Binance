export interface CategoryApiResponse {
  id: string | number;
  name: string;
  imageUrl?: string;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  imageUrl: string;
  status: "Active" | "Blocked";
}

export const mapCategoryApiToCategory = (apiCategory: CategoryApiResponse): Category => ({
  id: String(apiCategory.id),
  name: apiCategory.name ?? "",
  imageUrl: apiCategory.imageUrl ?? "",
  status: apiCategory.active ? "Active" : "Blocked",
});

export const mapCategoriesApiToCategories = (
  apiCategories: CategoryApiResponse[]
): Category[] => apiCategories.map(mapCategoryApiToCategory);
