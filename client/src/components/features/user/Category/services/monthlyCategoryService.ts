import apiRequest from '../../../../../api/apiRequest';

export type CategoryRecord = {
  id: string | number;
  name: string;
  imageUrl?: string;
  status?: boolean;
  active?: boolean;
};

export type MonthlyCategoryItem = {
  id: string | number;
  categoryId: string | number;
  budget?: number;
};

export type MonthlyCategoryRecord = {
  id: string | number;
  userId: string | number;
  month: string;
  totalBudget?: number;
  balence?: number;
  categories?: MonthlyCategoryItem[];
};

export type CategoryBudget = {
  id: string | number;
  monthlyCategoryId: string | number;
  categoryId: string | number;
  name: string;
  budget: number;
};

const toMonthKey = (value: string): string => {
  const trimmed = value.trim();
  if (trimmed.length >= 7) {
    return trimmed.slice(0, 7);
  }
  return trimmed;
};

const toStoredMonth = (monthKey: string): string => `${monthKey}-01`;

const parsePositiveNumber = (value: number | string): number => {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < 0) {
    return 0;
  }
  return parsed;
};

const generateEntryId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cat_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
};

export const listCategories = async (): Promise<CategoryRecord[]> => {
  const categories = await apiRequest<CategoryRecord[]>('categories', 'GET');
  return categories.filter((category) => category.active !== false && category.status !== false);
};

const fetchMonthlyCategoryRecords = async (
  userId: string | number,
  monthKey: string
): Promise<MonthlyCategoryRecord[]> => {
  const params = new URLSearchParams();
  params.append('userId', String(userId));

  if (monthKey.trim().length > 0) {
    params.append('month_like', toMonthKey(monthKey));
  }

  const endpoint = `monthlyCategories?${params.toString()}`;
  return apiRequest<MonthlyCategoryRecord[]>(endpoint, 'GET');
};

export const getMonthlyCategoryRecord = async (
  userId: string | number,
  monthKey: string
): Promise<MonthlyCategoryRecord | null> => {
  const normalizedMonth = toMonthKey(monthKey);
  if (!normalizedMonth) {
    return null;
  }

  const records = await fetchMonthlyCategoryRecords(userId, normalizedMonth);
  if (records.length === 0) {
    return null;
  }

  const storedMonth = toStoredMonth(normalizedMonth);
  const exact = records.find(
    (record) => record.month === storedMonth || record.month?.startsWith(normalizedMonth)
  );

  return exact ?? records[0];
};

type CreateMonthlyCategoryRecordPayload = {
  userId: string | number;
  monthKey: string;
  categories?: MonthlyCategoryItem[];
};

const createMonthlyCategoryRecord = async ({
  userId,
  monthKey,
  categories = [],
}: CreateMonthlyCategoryRecordPayload): Promise<MonthlyCategoryRecord> => {
  const normalizedMonth = toMonthKey(monthKey);
  if (!normalizedMonth) {
    throw new Error('Thang khong hop le.');
  }

  return apiRequest<MonthlyCategoryRecord>('monthlyCategories', 'POST', {
    userId,
    month: toStoredMonth(normalizedMonth),
    categories,
    totalBudget: 0,
    balence: 0,
  });
};

export const ensureMonthlyCategoryRecord = async (
  userId: string | number,
  monthKey: string
): Promise<MonthlyCategoryRecord> => {
  const existing = await getMonthlyCategoryRecord(userId, monthKey);
  if (existing) {
    return existing;
  }
  return createMonthlyCategoryRecord({
    userId,
    monthKey,
    categories: [],
  });
};

export type SaveCategoryEntryPayload = {
  userId: string | number;
  monthKey: string;
  categoryId: string | number;
  budget: number;
};

export const saveCategoryEntry = async ({
  userId,
  monthKey,
  categoryId,
  budget,
}: SaveCategoryEntryPayload): Promise<MonthlyCategoryRecord> => {
  const normalizedMonth = toMonthKey(monthKey);
  if (!normalizedMonth) {
    throw new Error('Khong the xac dinh thang hien tai.');
  }

  const record = await ensureMonthlyCategoryRecord(userId, normalizedMonth);
  const currentItems = Array.isArray(record.categories) ? [...record.categories] : [];
  const normalizedCategoryId = String(categoryId);
  const targetIndex = currentItems.findIndex(
    (item) => String(item.categoryId) === normalizedCategoryId
  );

  const nextBudget = parsePositiveNumber(budget);

  if (targetIndex >= 0) {
    currentItems[targetIndex] = {
      ...currentItems[targetIndex],
      budget: nextBudget,
    };
  } else {
    currentItems.push({
      id: generateEntryId(),
      categoryId,
      budget: nextBudget,
    });
  }

  return apiRequest<MonthlyCategoryRecord>(`monthlyCategories/${record.id}`, 'PATCH', {
    categories: currentItems,
  });
};

export const removeCategoryEntry = async (
  recordId: string | number,
  categoryEntryId: string | number
): Promise<MonthlyCategoryRecord> => {
  const record = await apiRequest<MonthlyCategoryRecord>(`monthlyCategories/${recordId}`, 'GET');
  const currentItems = Array.isArray(record.categories) ? [...record.categories] : [];

  const filtered = currentItems.filter((item) => String(item.id) !== String(categoryEntryId));

  return apiRequest<MonthlyCategoryRecord>(`monthlyCategories/${recordId}`, 'PATCH', {
    categories: filtered,
  });
};

export const mapRecordToBudgets = (
  record: MonthlyCategoryRecord | null,
  categories: CategoryRecord[]
): CategoryBudget[] => {
  if (!record || !Array.isArray(record.categories)) {
    return [];
  }

  const categoryMap = new Map<string, CategoryRecord>();
  categories.forEach((category) => {
    categoryMap.set(String(category.id), category);
  });

  return record.categories.map((item) => {
    const lookupKey = String(item.categoryId);
    const category = categoryMap.get(lookupKey);
    return {
      id: item.id,
      monthlyCategoryId: record.id,
      categoryId: item.categoryId,
      name: category?.name ?? `Danh muc ${lookupKey}`,
      budget: parsePositiveNumber(item.budget ?? 0),
    };
  });
};

export const getUnusedCategories = (
  record: MonthlyCategoryRecord | null,
  categories: CategoryRecord[]
): CategoryRecord[] => {
  if (!record || !Array.isArray(record.categories) || record.categories.length === 0) {
    return categories;
  }

  const used = new Set<string>();
  record.categories.forEach((item) => {
    used.add(String(item.categoryId));
  });

  return categories.filter((category) => !used.has(String(category.id)));
};

export default {
  listCategories,
  getMonthlyCategoryRecord,
  ensureMonthlyCategoryRecord,
  saveCategoryEntry,
  removeCategoryEntry,
  mapRecordToBudgets,
  getUnusedCategories,
};
