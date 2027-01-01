import { useEffect, useState, type FormEvent } from "react";
import type { Activity, ActivityType, Customer } from "../types";

const API_URL = import.meta.env.VITE_API_URL;

const ACTIVITY_TYPES: ActivityType[] = ["Call", "Email", "Meeting", "Note"];


const typeStyles: Record<ActivityType, string> = {
  Call: "bg-blue-100 text-blue-700",
  Email: "bg-amber-100 text-amber-700",
  Meeting: "bg-green-100 text-green-700",
  Note: "bg-slate-100 text-slate-700",
  Unknown: "bg-slate-100 text-slate-500",
};

function formatDate(value: string) {
  // Backend stores UTC; add "Z" if it's missing so the browser converts to local time
  const iso = value.endsWith("Z") ? value : `${value}Z`;
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const [customerId, setCustomerId] = useState("");
  const [type, setType] = useState<ActivityType>("Call");
  const [description, setDescription] = useState("");
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null);

  async function fetchData() {
    try {
      const [activitiesRes, customersRes] = await Promise.all([
        fetch(`${API_URL}/activities`),
        fetch(`${API_URL}/customers`),
      ]);

      const activitiesData: Activity[] = await activitiesRes.json();
      const customersData: Customer[] = await customersRes.json();

      // Newest first
      activitiesData.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      setActivities(activitiesData);
      setCustomers(customersData);
    } catch (error) {
      console.error("Error fetching activities:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function resetForm() {
    setEditingActivityId(null);
    setCustomerId("");
    setType("Call");
    setDescription("");
  }

  function startEdit(activity: Activity) {
    setEditingActivityId(activity.id);
    setCustomerId(String(activity.customerId));
    setType(activity.type);
    setDescription(activity.description ?? "");
  }

  async function handleDelete(id: number) {
    try {
      await fetch(`${API_URL}/activities/${id}`, { method: "DELETE" });
      setActivities(activities.filter((a) => a.id !== id));
    } catch (error) {
      console.error("Error deleting activity:", error);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingActivityId && !customerId) {
      alert("Pick a customer first.");
      return;
    }

    try {
      if (editingActivityId) {
        await fetch(`${API_URL}/activities/${editingActivityId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, description }),
        });
      } else {
        await fetch(`${API_URL}/activities`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerId: Number(customerId),
            type,
            description,
          }),
        });
      }

      await fetchData();
      resetForm();
    } catch (error) {
      console.error("Error saving activity:", error);
    }
  }

  if (loading) {
    return <p className="text-slate-500">Loading activities...</p>;
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Activities</h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-wrap items-center gap-3 mb-8"
      >
        <select
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          disabled={editingActivityId !== null}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="">Select customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value as ActivityType)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          {ACTIVITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="flex-1 min-w-60 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />

        <button
          type="submit"
          className="bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-slate-700 transition-colors"
        >
          {editingActivityId ? "Update Activity" : "Add Activity"}
        </button>

        {editingActivityId && (
          <button
            type="button"
            onClick={resetForm}
            className="text-sm text-slate-600 hover:underline"
          >
            Cancel
          </button>
        )}
      </form>

      {activities.length === 0 ? (
        <p className="text-slate-500">No activities yet. Log one above.</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {activities.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                    {formatDate(a.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-medium">{a.customerName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        typeStyles[a.type] ?? typeStyles.Unknown
                      }`}
                    >
                      {a.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{a.description}</td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <button
                      onClick={() => startEdit(a)}
                      className="text-slate-600 hover:text-slate-900 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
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

export default Activities;