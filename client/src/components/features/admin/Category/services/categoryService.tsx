import apiRequest from "../../../../../api/apiRequest";
import type { Category, CategoryApiResponse } from "../../../../../types/category/categoryType";
import {
  mapCategoriesApiToCategories,
  mapCategoryApiToCategory,
} from "../../../../../types/category/categoryType";

const CATEGORY_ENDPOINT = "categories";

export const getAllCategories = async (): Promise<Category[]> => {
  const categories = await apiRequest<CategoryApiResponse[]>(CATEGORY_ENDPOINT, "GET");
  return mapCategoriesApiToCategories(categories);
};

export const createCategoryRequest = async (payload: {
  name: string;
  imageUrl: string;
}): Promise<Category> => {
  const createdCategory = await apiRequest<CategoryApiResponse>(CATEGORY_ENDPOINT, "POST", {
    name: payload.name,
    imageUrl: payload.imageUrl,
    active: true,
  });

  return mapCategoryApiToCategory(createdCategory);
};

export const updateCategoryRequest = async (
  categoryId: string,
  payload: { name: string; imageUrl: string }
): Promise<Category> => {
  const updatedCategory = await apiRequest<CategoryApiResponse>(
    `${CATEGORY_ENDPOINT}/${categoryId}`,
    "PATCH",
    payload
  );

  return mapCategoryApiToCategory(updatedCategory);
};

export const updateCategoryStatus = async (categoryId: string, active: boolean): Promise<Category> => {
  const updatedCategory = await apiRequest<CategoryApiResponse>(
    `${CATEGORY_ENDPOINT}/${categoryId}`,
    "PATCH",
    { active }
  );

  return mapCategoryApiToCategory(updatedCategory);
};

export default {
  getAllCategories,
  createCategoryRequest,
  updateCategoryRequest,
  updateCategoryStatus,
};
