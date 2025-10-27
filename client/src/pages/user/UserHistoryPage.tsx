const UserHistoryPage = () => {
  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">Transaction history</h1>
        <p className="text-sm text-slate-600">
          Track where your money goes. Filters and charts will be added in upcoming updates.
        </p>
      </header>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-700">
          Once implemented, this section will list your most recent transactions and summaries.
        </p>
      </div>
    </section>
  );
};

export default UserHistoryPage;
