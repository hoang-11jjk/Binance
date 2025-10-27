export default function BudgetCards() {
  return (
    <section className="space-y-4">
      <div className="rounded-xl bg-white p-6 shadow text-center">
        <p className="text-slate-700 mb-2">Số tiền còn lại</p>
        <span className="text-emerald-600 font-semibold">+0 VND</span>
      </div>

      <div className="rounded-xl bg-white p-6 shadow text-center">
        <span className="text-slate-500 text-sm px-3 mb-2">
          📅 Chọn tháng:
        </span>
        <input
          type="month"
          className="w-full max-w-xs mx-auto rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    </section>
  );
}
