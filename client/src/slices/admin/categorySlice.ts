import type { Category } from '../../types/category/categoryType';
import {
  createCategoryRequest,
  getAllCategories,
  updateCategoryRequest,
  updateCategoryStatus as updateCategoryStatusRequest,
} from '../../components/features/admin/Category/services/categoryService';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../stores/store';


type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface categorySlideState {
  categories: Category[];
  status: RequestStatus;
  error: string | null;
}

const initialState: categorySlideState = {
    categories: [],
    status: 'idle',
    error: null,
};

export const fetchCategories = createAsyncThunk<Category[], void, { rejectValue: string }>(
  'categoryDashboard/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const categories = await getAllCategories();
      return categories;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_error) {
      return rejectWithValue('Khong the tai danh sach danh muc. Vui long thu lai.');
    }
  }
);

export const updateCategoryStatus = createAsyncThunk<
  Category,
  { categoryId: string; action: 'block' | 'unblock' },
  { rejectValue: string }
>('categoryDashboard/updateCategoryStatus', async ({ categoryId, action }, { rejectWithValue }) => {
  try {
    const updatedCategory = await updateCategoryStatusRequest(
      categoryId,
      action === 'unblock'
    );
    return updatedCategory;
  } catch (_error) {
    return rejectWithValue('Khong the cap nhat trang thai danh muc. Vui long thu lai.');
  }
});

export const createCategory = createAsyncThunk<
  Category,
  { name: string; imageUrl: string },
  { rejectValue: string }
>('categoryDashboard/createCategory', async ({ name, imageUrl }, { rejectWithValue }) => {
  try {
    const category = await createCategoryRequest({ name, imageUrl });
    return category;
  } catch (_error) {
    return rejectWithValue('Khong the tao danh muc moi. Vui long thu lai.');
  }
});

export const editCategory = createAsyncThunk<
  Category,
  { categoryId: string; data: { name: string; imageUrl: string } },
  { rejectValue: string }
>('categoryDashboard/editCategory', async ({ categoryId, data }, { rejectWithValue }) => {
  try {
    const category = await updateCategoryRequest(categoryId, data);
    return category;
  } catch (_error) {
    return rejectWithValue('Khong the cap nhat danh muc. Vui long thu lai.');
  }
});

const categorySlice = createSlice({
  name: 'categoryDashboard',
  initialState,
  reducers: {
    resetCategoryState: (state) => {
      state.categories = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {  
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.categories = action.payload;
        state.error = null;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Khong the tai danh sach danh muc. Vui long thu lai.';
      })
      .addCase(updateCategoryStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateCategoryStatus.fulfilled, (state, action) => {
        const updatedCategory = action.payload;
        const index = state.categories.findIndex((category) => category.id === updatedCategory.id);
        if (index !== -1) {
          state.categories[index] = updatedCategory;
        }
      })
      .addCase(updateCategoryStatus.rejected, (state, action) => {
        state.error = action.payload ?? 'Khong the cap nhat trang thai danh muc. Vui long thu lai.';
      })
      .addCase(createCategory.pending, (state) => {
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.categories = [action.payload, ...state.categories];
        state.error = null;
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.error = action.payload ?? 'Khong the tao danh muc moi. Vui long thu lai.';
      })
      .addCase(editCategory.pending, (state) => {
        state.error = null;
      })
      .addCase(editCategory.fulfilled, (state, action) => {
        const updatedCategory = action.payload;
        const index = state.categories.findIndex((category) => category.id === updatedCategory.id);
        if (index !== -1) {
          state.categories[index] = updatedCategory;
        }
        state.error = null;
      })
      .addCase(editCategory.rejected, (state, action) => {
        state.error = action.payload ?? 'Khong the cap nhat danh muc. Vui long thu lai.';
      });
  },
});

export const { resetCategoryState } = categorySlice.actions;

export const selectCategories = (state: RootState): Category[] => state.category.categories;
export const selectCategoryStatus = (state: RootState): RequestStatus => state.category.status;
export const selectCategoryError = (state: RootState): string | null => state.category.error;

export default categorySlice.reducer;
