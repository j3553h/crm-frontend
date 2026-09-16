import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [editingCompanyId, setEditingCompanyId] = useState(null);

  return (
    <div>
      <h1>Companies</h1>
    </div>
  );
}

export default Companies;