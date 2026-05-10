"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { error } from "console";

interface Props {
  mode: "create" | "edit";
  invoiceId?: string;
}

export default function InvoiceForm({ mode, invoiceId }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode === "edit");

  const [partners, setPartners] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  const [form, setForm] = useState({
    partner_id: "",
    invoice_user_id: "",
    invoice_date: "",
    invoice_date_due: "",
  });

  const [lines, setLines] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();

    if (mode === "edit" && invoiceId) {
      loadInvoice();
    }
  }, []);

  const loadInitialData = async () => {
    try {
      const [partnersRes, usersRes, productsRes] =
        await Promise.all([
          fetch("/api/odoo/partners", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
          }),
          fetch("/api/odoo/users", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
          }),
          fetch("/api/odoo/products", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({}),
          }),
        ]);

      const partnersJson = await partnersRes.json();
      const partners = partnersJson.result;
      const usersJson = await usersRes.json();
      const users = usersJson.result;
      const productsJson = await productsRes.json();
      const products = productsJson.result;
      setPartners(partners);
      setUsers(users);
      setProducts(products);
    } catch (err) {
      console.error(err);
    }
  };

  const loadInvoice = async () => {
    try {
      const res = await fetch(`/api/odoo/account/invoices/${invoiceId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();

      const invoice = json.result;

      setForm({
        partner_id: invoice.partner_id?.toString() || "",
        invoice_user_id: invoice.invoice_user_id?.toString() || "",
        invoice_date: invoice.invoice_date || "",
        invoice_date_due: invoice.invoice_date_due || "",
      });

      setLines(
        (invoice.invoice_line_ids || []).map((line: any) => ({
          id: line.id,
          product_id: line.product_id?.toString() || "",
          quantity: line.quantity?.toString() || "1",
          price_unit: line.price_unit?.toString() || "0",
        })),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const addLine = () => {
    setLines([
      ...lines,
      {
        product_id: "",
        quantity: "1",
        price_unit: "0",
      },
    ]);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const updateLine = (index: number, field: string, value: string) => {
    const updated = [...lines];

    updated[index][field] = value;

    if (field === "product_id") {
      const product = products.find((p) => p.id === Number(value));

      if (product) {
        updated[index].price_unit = product.list_price.toString();
      }
    }

    setLines(updated);
  };

  const totalAmount = useMemo(() => {
    return lines.reduce((sum, line) => {
      return sum + Number(line.quantity || 0) * Number(line.price_unit || 0);
    }, 0);
  }, [lines]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        partner_id: Number(form.partner_id),
        invoice_user_id: Number(form.invoice_user_id),
        invoice_date: form.invoice_date,
        invoice_date_due: form.invoice_date_due,
        invoice_line_ids: lines.map((line) => ({
          id: line.id,
          product_id: Number(line.product_id),
          quantity: Number(line.quantity),
          price_unit: Number(line.price_unit),
        })),
      };

      const url =
        mode === "create"
          ? "/api/odoo/account/invoices/create"
          : `/api/odoo/account/invoices/${invoiceId}/update`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (json.result) {
        router.push("/dashboard/invoices");
      } else {
        alert(json?.error?.data?.message || "Failed to save");
      }
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {mode === "create" ? "Create Invoice" : "Edit Invoice"}
          </h1>
        </div>

        <button
          onClick={() => router.push("/dashboard/invoices")}
          className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-2"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Invoice Info */}
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Customer */}
            <div>
              <label className="mb-2 block text-sm font-medium">Customer</label>

              <select
                value={form.partner_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    partner_id: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3"
              >
                <option value="">Select customer</option>

                {partners.map((partner) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.display_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Salesperson */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Salesperson
              </label>

              <select
                value={form.invoice_user_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoice_user_id: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3"
              >
                <option value="">Select salesperson</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Invoice Date */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Invoice Date
              </label>

              <input
                type="date"
                value={form.invoice_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoice_date: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3"
              />
            </div>

            {/* Invoice Date Due */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Invoice Date Due
              </label>

              <input
                type="date"
                value={form.invoice_date_due}
                onChange={(e) =>
                  setForm({
                    ...form,
                    invoice_date_due: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3"
              />
            </div>
          </div>
        </div>

        {/* Invoice Lines */}
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">Invoice Lines</h2>

            <button
              type="button"
              onClick={addLine}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white"
            >
              <Plus size={16} />
              Add Product
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b">
                  <th className="px-4 py-3 text-left text-sm">Product</th>

                  <th className="px-4 py-3 text-left text-sm">Quantity</th>

                  <th className="px-4 py-3 text-left text-sm">Unit Price</th>

                  <th className="px-4 py-3 text-left text-sm">Subtotal</th>

                  <th />
                </tr>
              </thead>

              <tbody>
                {lines.map((line, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    {/* Product */}
                    <td className="px-4 py-4">
                      <select
                        value={line.product_id}
                        onChange={(e) =>
                          updateLine(index, "product_id", e.target.value)
                        }
                        className="w-full rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
                      >
                        <option value="">Select product</option>

                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Quantity */}
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(e) =>
                          updateLine(index, "quantity", e.target.value)
                        }
                        className="w-24 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
                      />
                    </td>

                    {/* Unit Price */}
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.price_unit}
                        onChange={(e) =>
                          updateLine(index, "price_unit", e.target.value)
                        }
                        className="w-32 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
                      />
                    </td>

                    {/* Subtotal */}
                    <td className="px-4 py-4 font-medium text-green-600">
                      $
                      {(
                        Number(line.quantity) * Number(line.price_unit)
                      ).toLocaleString()}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => removeLine(index)}
                        className="rounded-lg border border-red-100 p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="mt-8 flex justify-end">
            <div className="rounded-2xl bg-gray-50 px-6 py-4">
              <p className="text-sm text-gray-500">Total Amount</p>

              <h2 className="mt-1 text-3xl font-bold text-green-600">
                ${totalAmount.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard/invoices")}
            className="rounded-2xl border border-gray-100 bg-white px-6 py-3"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
          >
            {loading && <Loader2 className="animate-spin" />}

            <Save size={16} />

            {mode === "create" ? "Create Invoice" : "Save Invoice"}
          </button>
        </div>
      </form>
    </div>
  );
}
