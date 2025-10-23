export interface CategoryApiResponse {
  id: number;
  name: string;
  imageUrl?: string;
  active: boolean;
}

export interface Category {
  id: number;
  name: string;
  imageUrl: string;
  status: 'Active' | 'Deactivate';
}

export const mapCategoryApiToCategory = (apiCategory: CategoryApiResponse): Category => ({
  id: apiCategory.id,
  name: apiCategory.name ?? '',
  imageUrl: apiCategory.imageUrl ?? '',
  status: apiCategory.active ? 'Active' : 'Deactivate',
});

export const mapCategoriesApiToCategories = (
  apiCategories: CategoryApiResponse[]
): Category[] => apiCategories.map(mapCategoryApiToCategory);
