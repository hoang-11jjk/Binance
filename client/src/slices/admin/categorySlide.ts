import type { Category } from '../../types/category/categoryType';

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