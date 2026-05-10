"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Phone,
  Mail,
  DollarSign,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/odoo/crm/opportunities", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();
      const opportunities = json.result;
      setOpportunities(opportunities);
    } catch (err) {
      console.error(err);
      setError("Failed to load opportunities");
    } finally {
      setLoading(false);
    }
  };

  const filteredOpportunities = opportunities.filter((opportunity) =>
    opportunity.name?.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async (opportunityId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this opportunity?",
    );

    if (!confirmed) return;

    try {
      const res = await fetch(`/api/odoo/crm/opportunities/${opportunityId}/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();

      if (json.result) {
        setOpportunities((prev) => prev.filter((item) => item.id !== opportunityId));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete opportunity");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Opportunities</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your sales opportunities and customers
          </p>
        </div>

        <button
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-lg transition cursor-pointer hover:bg-blue-700"
          onClick={() => router.push("/dashboard/opportunities/new")}
        >
          <Plus size={18} />
          New Opportunity
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Opportunities</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {opportunities.length}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Expected Revenue</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            $
            {opportunities
              .reduce((sum, item) => sum + (item.expected_revenue || 0), 0)
              .toLocaleString()}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Salespersons</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {
              new Set(opportunities.map((opportunity) => opportunity.user_id?.[1]).filter(Boolean))
                .size
            }
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />

          <input
            type="text"
            placeholder="Search opportunities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-gray-500">Loading opportunities...</div>
        ) : filteredOpportunities.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Opportunity
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Contact
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Probability
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Revenue
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Salesperson
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOpportunities.map((opportunity) => (
                  <tr key={opportunity.id} className="transition hover:bg-gray-50">
                    {/* Opportunity */}
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {opportunity.name}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {opportunity.partner_id?.[1] || "No customer"}
                        </p>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-5">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Mail size={14} />
                          {opportunity.email_from || "-"}
                        </div>

                        <div className="flex items-center gap-2 text-gray-700">
                          <Phone size={14} />
                          {opportunity.phone || "-"}
                        </div>
                      </div>
                    </td>

                    {/* Probability */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{
                              width: `${opportunity.probability || 0}%`,
                            }}
                          />
                        </div>

                        <span className="text-sm font-medium text-gray-700">
                          {opportunity.probability || 0}%
                        </span>
                      </div>
                    </td>

                    {/* Revenue */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 font-medium text-green-600">
                        <DollarSign size={16} />
                        {(opportunity.expected_revenue || 0).toLocaleString()}
                      </div>
                    </td>

                    {/* Salesperson */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                          {opportunity.user_id?.[1]?.charAt(0) || "U"}
                        </div>

                        <span>{opportunity.user_id?.[1] || "-"}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition cursor-pointer hover:bg-gray-100"
                          onClick={() =>
                            router.push(`/dashboard/opportunities/${opportunity.id}/edit`)
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button className="rounded-lg border border-red-200 p-2 text-red-500 transition cursor-pointer hover:bg-red-50"
                          onClick={() => handleDelete(opportunity.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <p className="text-lg font-medium text-gray-700">No opportunities found</p>

            <p className="mt-2 text-sm text-gray-500">
              Try creating a new opportunity or changing your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
