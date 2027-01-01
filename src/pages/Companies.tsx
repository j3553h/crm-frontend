import { useEffect, useState, type FormEvent } from "react";
import type { Company } from "../types";

const API_URL = import.meta.env.VITE_API_URL;

function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [editingCompanyId, setEditingCompanyId] = useState<number | null>(null);

  async function fetchCompanies() {
    try {
      const response = await fetch(`${API_URL}/companies`);
      const data: Company[] = await response.json();
      setCompanies(data);
    } catch (error) {
      console.error("Error fetching companies:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCompanies();
  }, []);

  function resetForm() {
    setEditingCompanyId(null);
    setName("");
    setIndustry("");
  }

  function startEdit(company: Company) {
    setEditingCompanyId(company.id);
    setName(company.name);
    setIndustry(company.industry ?? "");
  }

  async function handleDelete(id: number) {
    try {
      const response = await fetch(`${API_URL}/companies/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        alert("Couldn't delete this company. It may still have customers assigned to it.");
        return;
      }

      setCompanies(companies.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Error deleting company:", error);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const company = { name, industry };

    try {
      const url = editingCompanyId
        ? `${API_URL}/companies/${editingCompanyId}`
        : `${API_URL}/companies`;

      const method = editingCompanyId ? "PUT" : "POST";

      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(company),
      });

      await fetchCompanies();
      resetForm();
    } catch (error) {
      console.error("Error saving company:", error);
    }
  }

  if (loading) {
    return <p className="text-slate-500">Loading companies...</p>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Companies</h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-wrap items-center gap-3 mb-8"
      >
        <input
          type="text"
          placeholder="Company name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-48 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />

        <input
          type="text"
          placeholder="Industry"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="flex-1 min-w-40 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />

        <button
          type="submit"
          className="bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-slate-700 transition-colors"
        >
          {editingCompanyId ? "Update Company" : "Add Company"}
        </button>

        {editingCompanyId && (
          <button
            type="button"
            onClick={resetForm}
            className="text-sm text-slate-600 hover:underline"
          >
            Cancel
          </button>
        )}
      </form>

      {companies.length === 0 ? (
        <p className="text-slate-500">No companies yet. Add one above.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Industry</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {companies.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.industry || (
                      <span className="text-slate-400 italic">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button
                      onClick={() => startEdit(c)}
                      className="text-slate-600 hover:text-slate-900 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-600 hover:text-red-800 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Companies;