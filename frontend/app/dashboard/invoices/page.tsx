"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Receipt,
  Eye,
  DollarSign,
  Calendar,
  User,
  Trash2,
  Pencil,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const router = useRouter();

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/odoo/account/invoices", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();

      setInvoices(json.result || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(
    (invoice) =>
      (invoice.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (invoice.partner_id?.[1] || "")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage customer invoices and payments
          </p>
        </div>

        <button
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-lg transition cursor-pointer hover:bg-blue-700"
          onClick={() => router.push("/dashboard/invoices/new")}
        >
          <Plus size={18} />
          New Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Invoices</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {invoices.length}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Amount</p>

          <h2 className="mt-2 text-3xl font-bold text-green-600">
            $
            {invoices
              .reduce((sum, item) => sum + (item.amount_total || 0), 0)
              .toLocaleString()}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Paid Invoices</p>

          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {
              invoices.filter((invoice) => invoice.payment_state === "paid")
                .length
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
            placeholder="Search invoices..."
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
            Loading invoices...
          </div>
        ) : filteredInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Invoice
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Customer
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Invoice Date
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Total
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="transition hover:bg-gray-50">
                    {/* Invoice */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {invoice.name || "/"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        {invoice.partner_id?.[1] || "-"}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Calendar size={16} />

                        {invoice.invoice_date || "-"}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 font-medium text-green-600">
                        <DollarSign size={16} />

                        {(invoice.amount_total || 0).toLocaleString()}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          invoice.payment_state === "paid"
                            ? "bg-green-100 text-green-700"
                            : invoice.payment_state === "partial"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {invoice.payment_state || "not_paid"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition cursor-pointer hover:bg-gray-100"
                          onClick={() =>
                            router.push(
                              `/dashboard/invoices/${invoice.id}/edit`,
                            )
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="rounded-lg border border-red-200 p-2 text-red-500 transition cursor-pointer hover:bg-red-50"
                          onClick={() => handleDelete(invoice.id)}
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
              No invoices found
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search keyword.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
