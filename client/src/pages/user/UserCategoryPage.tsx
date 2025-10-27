const UserCategoryPage = () => {
  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
        <p className="text-sm text-slate-600">
          Manage the income and expense categories that keep your finances organised.
        </p>
      </header>

      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
        Category management tools will live here. For now, please continue exploring other areas.
      </div>
    </section>
  );
};

export default UserCategoryPage;
