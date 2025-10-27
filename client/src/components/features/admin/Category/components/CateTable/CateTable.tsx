import type { FC } from 'react';
import ActionButton from '../../../../../ui/ActionButton/ActionButton';
import StatusBadge from '../../../../../ui/StatusBadge/StatusBadge';
import type { Category } from '../../../../../../types/category/categoryType';

type CateTableProps = {
  categories: Category[];
  startIndex?: number;
  isLoading?: boolean;
  hasData?: boolean;
  onBlock?: (category: Category) => void;
  onUnblock?: (category: Category) => void;
  onEdit?: (category: Category) => void;
  mutatingCategoryId?: string | null;
};

const CateTable: FC<CateTableProps> = ({
  categories,
  startIndex = 0,
  isLoading = false,
  hasData = false,
  onBlock,
  onUnblock,
  onEdit,
  mutatingCategoryId = null,
}) => {
  const renderPlaceholderRow = (message: string) => (
    <tr>
      <td colSpan={5} className="py-6 text-center text-sm text-slate-500">
        {message}
      </td>
    </tr>
  );

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full table-auto">
        <thead>
          <tr className="text-left text-slate-500 text-sm">
            <th className="py-4 font-medium">STT</th>
            <th className="py-4 font-medium">Name</th>
            <th className="py-4 font-medium">Image</th>
            <th className="py-4 font-medium">Status</th>
            <th className="py-4 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {isLoading && categories.length === 0 && renderPlaceholderRow('Dang tai du lieu danh muc...')}
          {!isLoading &&
            categories.length === 0 &&
            renderPlaceholderRow(hasData ? 'Khong co danh muc o trang nay.' : 'Khong tim thay danh muc phu hop.')}

          {categories.map((category, idx) => {
            const isMutating = mutatingCategoryId === category.id;
            const isActive = category.status === 'Active';

            return (
              <tr key={category.id} className="text-slate-700">
                <td className="py-5">{startIndex + idx + 1}</td>
                <td className="py-5 font-medium">{category.name}</td>
                <td className="py-5">
                  {category.imageUrl ? (
                    <img
                      className="h-10 w-10 rounded object-cover"
                      src={category.imageUrl}
                      alt={category.name}
                    />
                  ) : (
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-slate-100 text-slate-400 text-sm">
                      N/A
                    </span>
                  )}
                </td>
                <td className="py-5">
                  <StatusBadge status={category.status} />
                </td>
                <td className="py-5">
                  <div className="flex items-center gap-2">
                    <ActionButton color="orange" onClick={() => onEdit?.(category)}>
                      Edit
                    </ActionButton>
                    {isActive ? (
                      <ActionButton
                        color="rose"
                        disabled={isMutating}
                        onClick={() => onBlock?.(category)}
                      >
                        {isMutating ? 'Blocking...' : 'Block'}
                      </ActionButton>
                    ) : (
                      <ActionButton
                        color="green"
                        disabled={isMutating}
                        onClick={() => onUnblock?.(category)}
                      >
                        {isMutating ? 'Unblocking...' : 'Unblock'}
                      </ActionButton>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CateTable;
