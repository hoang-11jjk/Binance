import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../stores/store';
import {
  listTransactions,
  createTransaction,
  deleteTransaction,
  type TransactionRecord,
  type CreateTransactionPayload,
} from '../../components/features/user/History/services/transactionService';

type TransactionState = {
  transactions: TransactionRecord[];
  isLoading: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  error: string | null;
};

const initialState: TransactionState = {
  transactions: [],
  isLoading: false,
  isSaving: false,
  isDeleting: false,
  error: null,
};

/**
 * Fetch all transactions
 */
export const fetchTransactions = createAsyncThunk(
  'transaction/fetchTransactions',
  async (
    payload: { monthKey?: string; monthlyCategoryId?: string | number } | undefined,
    { rejectWithValue }
  ) => {
    try {
      const transactions = await listTransactions(payload);
      return transactions;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Không thể tải danh sách giao dịch.';
      return rejectWithValue(message);
    }
  }
);

/**
 * Create a new transaction
 */
export const addTransaction = createAsyncThunk(
  'transaction/addTransaction',
  async (payload: CreateTransactionPayload, { rejectWithValue }) => {
    try {
      const transaction = await createTransaction(payload);
      return transaction;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Không thể thêm giao dịch.';
      return rejectWithValue(message);
    }
  }
);

/**
 * Delete a transaction
 */
export const removeTransaction = createAsyncThunk(
  'transaction/removeTransaction',
  async (id: string | number, { rejectWithValue }) => {
    try {
      await deleteTransaction(id);
      return id;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Không thể xóa giao dịch.';
      return rejectWithValue(message);
    }
  }
);

const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch transactions
    builder.addCase(fetchTransactions.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchTransactions.fulfilled, (state, action: PayloadAction<TransactionRecord[]>) => {
      state.isLoading = false;
      state.transactions = action.payload;
    });
    builder.addCase(fetchTransactions.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Add transaction
    builder.addCase(addTransaction.pending, (state) => {
      state.isSaving = true;
      state.error = null;
    });
    builder.addCase(addTransaction.fulfilled, (state, action: PayloadAction<TransactionRecord>) => {
      state.isSaving = false;
      state.transactions = [action.payload, ...state.transactions];
    });
    builder.addCase(addTransaction.rejected, (state, action) => {
      state.isSaving = false;
      state.error = action.payload as string;
    });

    // Remove transaction
    builder.addCase(removeTransaction.pending, (state) => {
      state.isDeleting = true;
      state.error = null;
    });
    builder.addCase(removeTransaction.fulfilled, (state, action: PayloadAction<string | number>) => {
      state.isDeleting = false;
      state.transactions = state.transactions.filter((t) => t.id !== action.payload);
    });
    builder.addCase(removeTransaction.rejected, (state, action) => {
      state.isDeleting = false;
      state.error = action.payload as string;
    });
  },
});

export const { clearError } = transactionSlice.actions;

// Selectors
export const selectTransactions = (state: RootState) => state.transaction.transactions;
export const selectIsLoading = (state: RootState) => state.transaction.isLoading;
export const selectIsSaving = (state: RootState) => state.transaction.isSaving;
export const selectIsDeleting = (state: RootState) => state.transaction.isDeleting;
export const selectError = (state: RootState) => state.transaction.error;

export default transactionSlice.reducer;
