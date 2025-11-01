import TableRow, { type Transaction } from './TableRow';

type TransactionTableProps = {
  transactions: Transaction[];
  onDelete: (id: string | number) => void;
};

const TransactionTable = ({ transactions, onDelete }: TransactionTableProps) => {
  return (
    <div className="">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-700 h-[36.5px]">
            <th className="px-2 py-2 text-left text-gray-300 font-medium text-sm">STT</th>
            <th className="px-2 py-2 text-left text-gray-300 font-medium text-sm">Category</th>
            <th className="px-2 py-2 text-left text-gray-300 font-medium text-sm">Budget</th>
            <th className="px-2 py-2 text-left text-gray-300 font-medium text-sm">Note</th>
            <th className="px-2 py-2 text-left text-gray-300 font-medium text-sm">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-2 py-8 text-center text-gray-400 text-sm">
                No transactions available
              </td>
            </tr>
          ) : (
            transactions.map((transaction) => (
              <TableRow
                key={transaction.id}
                transaction={transaction}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
