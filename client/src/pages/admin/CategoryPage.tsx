import { SearchBar } from "../../components/features/admin/Users/components";
import AddButton from "../../components/features/admin/Users/components/AddButton/AddButton";
import CateTable from "../../components/features/admin/Users/components/CateTable/CateTable";
import { useState } from "react";

const CategoryPage = () => {
  const [query, setQuery] = useState('');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-10">
        <div className="flex justify-between items-center mb-6">
          <AddButton />
          <SearchBar value={query} onChange={setQuery} placeholder="Search category..." />
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <CateTable />
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
