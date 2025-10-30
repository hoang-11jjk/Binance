export default function Banner() {
  return (
    <div className="rounded-xl bg-linear-to-r from-yellow-500/10 via-yellow-500/5 to-yellow-500/10 border border-yellow-500/30 px-6 py-5 shadow-xl shadow-yellow-500/5 backdrop-blur-sm">
      <div className="text-center">
        <div className="text-2xl font-bold text-yellow-500 tracking-wide flex items-center justify-center gap-2">
          🎯 Kiểm soát chi tiêu thông minh
        </div>
        <p className="text-gray-300 text-sm mt-2">
          Theo dõi ngân sách và thu chi hàng tháng dễ dàng
        </p>
      </div>
    </div>
  );
}
