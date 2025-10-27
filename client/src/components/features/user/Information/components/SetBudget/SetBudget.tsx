export default function SetBudget() {
  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <div className="flex items-center justify-center gap-3">
        <span className="text-slate-600 text-sm">💰 Ngân sách tháng:</span>

        <input
          type="text"
          placeholder="VD: 5000000"
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-600 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        />

        <button className="rounded-md bg-blue-500 px-4 py-2 text-white font-medium hover:bg-blue-600 transition">
          Lưu
        </button>
      </div>
    </div>
  );
}
