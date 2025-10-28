import { Trash2 } from 'lucide-react';

export type Transaction = {
  id: string | number;
  stt: number;
  categoryId?: string | number;
  category: string;
  budget: number;
  note: string;
};

type TableRowProps = {
  transaction: Transaction;
  onDelete: (id: string | number) => void;
};

const numberFormatter = new Intl.NumberFormat('vi-VN');

const TableRow = ({ transaction, onDelete }: TableRowProps) => {
  return (
    <tr className="border-b border-slate-200 hover:bg-slate-50 transition-colors h-[37px]">
      <td className="px-2 py-2 text-[#374151] text-sm">{transaction.stt}</td>
      <td className="px-2 py-2 text-[#374151] text-sm">{transaction.category}</td>
      <td className="px-2 py-2 text-[#374151] text-sm">
        {numberFormatter.format(transaction.budget)} $
      </td>
      <td className="px-2 py-2 text-[#374151] text-sm">{transaction.note}</td>
      <td className="px-2 py-2 text-center">
        <button
          type="button"
          onClick={() => onDelete(transaction.id)}
          className="inline-flex p-1 text-slate-600 hover:text-red-600 transition-colors"
          aria-label="Delete transaction"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </td>
    </tr>
  );
};

export default TableRow;
