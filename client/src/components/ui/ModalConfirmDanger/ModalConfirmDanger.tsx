export default function ConfirmDeleteModal() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl w-[400px] p-6">
        {/* Tiêu đề */}
        <h2 className="text-lg font-semibold text-slate-800 mb-2">Xác nhận</h2>

        {/* Nội dung */}
        <p className="text-slate-500 mb-6">
          Bạn có chắc chắn muốn khóa tài khoản này khỏi hệ thống không?
        </p>

        <hr className="mb-4 border-slate-200" />

        {/* Nút hành động */}
        <div className="flex justify-end gap-3">
          <button className="px-4 py-2 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors">
            Hủy
          </button>
          <button className="px-4 py-2 rounded-md bg-rose-600 text-white hover:bg-rose-700 transition-colors">
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}
