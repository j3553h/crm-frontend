import { useEffect, useState, type FormEvent } from "react";
import type { Customer, Company } from "../types";

const API_URL = import.meta.env.VITE_API_URL;

function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [editingCustomerId, setEditingCustomerId] = useState<number | null>(null);

  async function fetchCustomers() {
    try {
      const response = await fetch(`${API_URL}/customers`);
      const data: Customer[] = await response.json();

      setCustomers(data);

      const companiesResponse = await fetch(`${API_URL}/companies`);
      const companiesData = await companiesResponse.json();

      setCompanies(companiesData);
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function handleDelete(id: number) {
    try {
      await fetch(`${API_URL}/customers/${id}`, {
        method: "DELETE",
      });

      setCustomers(customers.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Error deleting customer:", error);
    }
  }

  function startEdit(customer: Customer) {
    setEditingCustomerId(customer.id);

    setName(customer.name);
    setEmail(customer.email);

    const matchingCompany = companies.find(
      (company) => company.name === customer.companyName,
    );

    setCompanyId(matchingCompany ? String(matchingCompany.id) : "");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newCustomer = {
      name,
      email,
      companyId: companyId || null,
    };

    try {
      const url = editingCustomerId
        ? `${API_URL}/customers/${editingCustomerId}`
        : `${API_URL}/customers`;

      const method = editingCustomerId ? "PUT" : "POST";

      await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newCustomer),
      });

      // Refresh customer list from backend
      await fetchCustomers();

      // Reset form
      setEditingCustomerId(null);
      setName("");
      setEmail("");
      setCompanyId("");
    } catch (error) {
      console.error("Error creating customer:", error);
    }
  }

   if (loading) {
    return <p className="text-slate-500">Loading customers...</p>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Customers</h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-wrap items-center gap-3 mb-8"
      >
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-40 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 min-w-48 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />

        <select
          value={companyId}
          onChange={(e) => setCompanyId(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="">No Company</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-slate-700 transition-colors"
        >
          {editingCustomerId ? "Update Customer" : "Add Customer"}
        </button>

        {editingCustomerId && (
          <button
            type="button"
            onClick={() => {
              setEditingCustomerId(null);
              setName("");
              setEmail("");
              setCompanyId("");
            }}
            className="text-sm text-slate-600 hover:underline"
          >
            Cancel
          </button>
        )}
      </form>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.email}</td>
                <td className="px-4 py-3">
                  {c.companyName ?? (
                    <span className="text-slate-400 italic">Unassigned</span>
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
    </div>
  );
}

export default Customers;
