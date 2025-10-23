import ActionButton from '../ActionButton/ActionButton';
import StatusBadge from '../StatusBadge/StatusBadge';



const rows = [
  { id: 1, name: "Tiền tích lũy", icon: "$", active: true },
  { id: 2, name: "Tiền xăng", icon: "⛽", active: false }
];

export default function CateTable() {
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
          {rows.map((r, idx) => (
            <tr key={r.id} className="text-slate-700">
              <td className="py-5">{idx + 1}</td>
              <td className="py-5 font-medium">{r.name}</td>
              <td className="py-5">
                <span className="text-3xl leading-none">{r.icon}</span>
                {/* thay icon bằng <img className="h-8 w-8" src="..." alt="" /> nếu dùng ảnh */}
              </td>
              <td className="py-5">
                <StatusBadge status={r.active ? 'Active' : 'Deactivate'} />
              </td>
              <td className="py-5">
                <div className="flex items-center gap-2">
                  <ActionButton color="orange">Edit</ActionButton>
                  {r.active ? (
                    <ActionButton color="rose">Block</ActionButton>
                  ) : (
                    <ActionButton color="green">UnBlock</ActionButton>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


