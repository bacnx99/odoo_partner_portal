"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  DollarSign,
  Calendar,
  User,
  FileText,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const router = useRouter();

  useEffect(() => {
    loadQuotations();
  }, []);

  const loadQuotations = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/odoo/sale/quotations", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();

      setQuotations(json.result || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load quotations");
    } finally {
      setLoading(false);
    }
  };

  const filteredQuotations = quotations.filter((quotation) =>
    quotation.name?.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async (quotationId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this quotation?",
    );

    if (!confirmed) return;

    try {
      const res = await fetch(
        `/api/odoo/sale/quotations/${quotationId}/delete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        },
      );

      const json = await res.json();

      if (json.result) {
        setQuotations((prev) => prev.filter((item) => item.id !== quotationId));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete quotation");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quotations</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage customer quotations and sales proposals
          </p>
        </div>

        <button
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-blue-700"
          onClick={() => router.push("/dashboard/quotations/new")}
        >
          <Plus size={18} />
          New Quotation
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Quotations</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {quotations.length}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Amount</p>

          <h2 className="mt-2 text-3xl font-bold text-green-600">
            $
            {quotations
              .reduce((sum, item) => sum + (item.amount_total || 0), 0)
              .toLocaleString()}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Salespersons</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {
              new Set(quotations.map((q) => q.user_id?.[1]).filter(Boolean))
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
            placeholder="Search quotations..."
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
          <div className="p-10 text-center text-gray-500">
            Loading quotations...
          </div>
        ) : filteredQuotations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Quotation
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Customer
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Payment Terms
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Date (UTC)
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Amount
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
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
                {filteredQuotations.map((quotation) => (
                  <tr
                    key={quotation.id}
                    className="transition hover:bg-gray-50"
                  >
                    {/* Quotation */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {quotation.name}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="px-6 py-5 text-sm text-gray-700">
                      {quotation.partner_id?.[1] || "-"}
                    </td>

                    {/* Payment Terms */}
                    <td className="px-6 py-5 text-sm text-gray-700">
                      {quotation.payment_term_id?.[1] || "-"}
                    </td>

                    {/* Date */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Calendar size={14} />

                        {quotation.date_order || "-"}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 font-medium text-green-600">
                        <DollarSign size={16} />

                        {(quotation.amount_total || 0).toLocaleString()}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-600">
                        {quotation.state || "-"}
                      </span>
                    </td>

                    {/* Salesperson */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                          {quotation.user_id?.[1]?.charAt(0) || "U"}
                        </div>

                        <span>{quotation.user_id?.[1] || "-"}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          className="cursor-pointer rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
                          onClick={() =>
                            router.push(
                              `/dashboard/quotations/${quotation.id}/edit`,
                            )
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="cursor-pointer rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50"
                          onClick={() => handleDelete(quotation.id)}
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
            <p className="text-lg font-medium text-gray-700">
              No quotations found
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Try creating a new quotation or changing your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
