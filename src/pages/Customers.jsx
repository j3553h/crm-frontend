import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState("");
  const [editingCustomerId, setEditingCustomerId] = useState(null);

  async function fetchCustomers() {
    try {
      const response = await fetch(`${API_URL}/customers`);
      const data = await response.json();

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

  async function handleDelete(id) {
    try {
      await fetch(`${API_URL}/customers/${id}`, {
        method: "DELETE",
      });

      setCustomers(customers.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Error deleting customer:", error);
    }
  }

  function startEdit(customer) {
    setEditingCustomerId(customer.id);

    setName(customer.name);
    setEmail(customer.email);

    const matchingCompany = companies.find(
      (company) => company.name === customer.companyName,
    );

    setCompanyId(matchingCompany ? matchingCompany.id : "");
  }

  async function handleSubmit(e) {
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
    return <p>Loading customers...</p>;
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <select
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
          >
            <option value="">No Company</option>

            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit">
          {editingCustomerId ? "Update Customer" : "Add Customer"}
        </button>
      </form>
      <h2>Customers</h2>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Company</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.email}</td>
              <td>{c.companyName ?? "Unassigned"}</td>
              <td>
                <button onClick={() => handleDelete(c.id)}>Delete</button>
                <button onClick={() => startEdit(c)}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Customers;
