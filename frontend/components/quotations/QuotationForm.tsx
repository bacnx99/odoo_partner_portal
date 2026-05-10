"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";

import { useRouter } from "next/navigation";

interface Props {
  mode: "create" | "edit";
  quotationId?: string;
}

export default function QuotationForm({ mode, quotationId }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode === "edit");

  const [partners, setPartners] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [paymentTerms, setPaymentTerms] = useState<any[]>([]);

  const [form, setForm] = useState({
    partner_id: "",
    user_id: "",
    payment_term_id: "",
    date_order: "",
  });

  const [lines, setLines] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();

    if (mode === "edit" && quotationId) {
      loadQuotation();
    }
  }, []);

  const loadInitialData = async () => {
    try {
      const [partnersRes, usersRes, productsRes, paymentTermsRes] =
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
          fetch("/api/odoo/payment_terms", {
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
      const paymentTermsJson = await paymentTermsRes.json();
      const paymentTerms = paymentTermsJson.result;
      setPartners(partners);
      setUsers(users);
      setProducts(products);
      setPaymentTerms(paymentTerms);
    } catch (err) {
      console.error(err);
    }
  };

  const loadQuotation = async () => {
    try {
      const res = await fetch(`/api/odoo/sale/quotations/${quotationId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();

      const quotation = json.result;

      setForm({
        partner_id: quotation.partner_id?.toString() || "",
        user_id: quotation.user_id?.toString() || "",
        payment_term_id: quotation.payment_term_id?.toString() || "",
        date_order: quotation.date_order
          ? quotation.date_order.replace(" ", "T").slice(0, 16)
          : "",
      });

      setLines(
        quotation.order_line.map((line: any) => ({
          id: line.id,
          product_id: line.product_id?.toString(),
          quantity: line.quantity.toString(),
          price_unit: line.price_unit.toString(),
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
        ...form,
        partner_id: Number(form.partner_id),
        user_id: Number(form.user_id),
        payment_term_id: Number(form.payment_term_id),
        date_order: form.date_order.replace("T", " "),

        order_line: lines.map((line) => ({
          id: line.id,
          product_id: Number(line.product_id),
          quantity: Number(line.quantity),
          price_unit: Number(line.price_unit),
        })),
      };

      const url =
        mode === "create"
          ? "/api/odoo/sale/quotations/create"
          : `/api/odoo/sale/quotations/${quotationId}/update`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (json.result) {
        router.push("/dashboard/quotations");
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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {mode === "create" ? "Create Quotation" : "Edit Quotation"}
          </h1>
        </div>

        <button
          onClick={() => router.push("/dashboard/quotations")}
          className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-2 cusor-pointer"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* quotation info */}
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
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

            <div>
              <label className="mb-2 block text-sm font-medium">
                Salesperson
              </label>

              <select
                value={form.user_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    user_id: e.target.value,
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

            <div>
              <label className="mb-2 block text-sm font-medium">
                Payment Terms
              </label>

              <select
                value={form.payment_term_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    payment_term_id: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3"
              >
                <option value="">Select payment terms</option>

                {paymentTerms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Order Date
              </label>

              <input
                type="datetime-local"
                value={form.date_order}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date_order: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3"
              />
            </div>
          </div>
        </div>

        {/* lines */}
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">Order Lines</h2>

            <button
              type="button"
              onClick={addLine}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white cursor-pointer"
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

                    <td className="px-4 py-4">
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={line.price_unit}
                        onChange={(e) =>
                          updateLine(index, "price_unit", e.target.value)
                        }
                        className="w-32 rounded-xl border border-gray-100 bg-gray-50 px-3 py-2"
                      />
                    </td>

                    <td className="px-4 py-4 font-medium text-green-600">
                      $
                      {(
                        Number(line.quantity) * Number(line.price_unit)
                      ).toLocaleString()}
                    </td>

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

          <div className="mt-8 flex justify-end">
            <div className="rounded-2xl bg-gray-50 px-6 py-4">
              <p className="text-sm text-gray-500">Total Amount</p>

              <h2 className="mt-1 text-3xl font-bold text-green-600">
                ${totalAmount.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard/quotations")}
            className="rounded-2xl border border-gray-100 bg-white px-6 py-3 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-white cursor-pointer disabled:opacity-50"
          >
            {loading && <Loader2 className="animate-spin" />}

            <Save size={16} />

            {mode === "create" ? "Create Quotation" : "Save Quotation"}
          </button>
        </div>
      </form>
    </div>
  );
}
