import apiRequest from '../../../../../api/apiRequest';

// JSON Server DTO shape for /transactions
export type TransactionDTO = {
  id: string | number;
  categoryId: string | number;
  total: number;
  description: string;
  createdDate: string;
  // When using _expand=category
  category?: {
    id: string | number;
    name: string;
  };
};

// App-friendly record used by UI
export type TransactionRecord = {
  id: string | number;
  categoryId: string | number;
  category: string; // category name
  budget: number; // amount
  note: string; // description
  createdAt: string; // createdDate
};

export type CreateTransactionPayload = {
  categoryId: string | number;
  amount: number;
  note: string;
  monthlyCategoryId?: string | number;
};

/**
 * Map DTO from server to internal record
 */
const mapDtoToRecord = (dto: TransactionDTO): TransactionRecord => ({
  id: dto.id,
  categoryId: dto.categoryId,
  category: dto.category?.name ?? String(dto.categoryId),
  budget: dto.total,
  note: dto.description,
  createdAt: dto.createdDate,
});

/**
 * Fetch all transactions for the current user
 */
export const listTransactions = async (
  params?: { monthKey?: string; monthlyCategoryId?: string | number }
): Promise<TransactionRecord[]> => {
  const query: string[] = ['_expand=category'];
  if (params?.monthlyCategoryId !== undefined) {
    const id = encodeURIComponent(String(params.monthlyCategoryId));
    query.push(`monthlyCategoryId=${id}`);
  } else if (params?.monthKey) {
    const month = encodeURIComponent(params.monthKey);
    query.push(`createdDate_like=${month}`);
  }
  const url = `/transactions?${query.join('&')}`;
  const response = await apiRequest<TransactionDTO[]>(url, 'GET');
  return response.map(mapDtoToRecord);
};

/**
 * Create a new transaction
 */
export const createTransaction = async (
  payload: CreateTransactionPayload
): Promise<TransactionRecord> => {
  const created = await apiRequest<TransactionDTO>(
    '/transactions',
    'POST',
    {
      categoryId: payload.categoryId,
      total: payload.amount,
      description: payload.note,
      createdDate: new Date().toISOString().slice(0, 10),
      ...(payload.monthlyCategoryId ? { monthlyCategoryId: payload.monthlyCategoryId } : {}),
    }
  );
  // Fetch expanded record to include category name
  const idQuery = encodeURIComponent(String(created.id));
  const expanded = await apiRequest<TransactionDTO>(
    `/transactions/${idQuery}?_expand=category`,
    'GET'
  );
  return mapDtoToRecord(expanded);
};

/**
 * Delete a transaction by ID
 */
export const deleteTransaction = async (id: string | number): Promise<void> => {
  await apiRequest<void>(`/transactions/${id}`, 'DELETE');
};
