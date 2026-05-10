"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";

interface OpportunityFormProps {
  mode: "create" | "edit";
  opportunityId?: string;
}

export default function OpportunityForm({ mode, opportunityId }: OpportunityFormProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode === "edit");
  const [partners, setPartners] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    partner_id: "",
    email_from: "",
    phone: "",
    expected_revenue: "",
    probability: "",
    user_id: "",
    description: "",
  });

  useEffect(() => {
    loadPartners();
    loadUsers();

    if (mode === "edit" && opportunityId) {
      loadOpportunity();
    }
  }, [opportunityId]);

  const loadPartners = async () => {
    try {
      const res = await fetch("/api/odoo/partners", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      const partners = json.result;
      setPartners(partners);
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/odoo/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();
      const users = json.result;

      setUsers(users);
    } catch (err) {
      console.error(err);
    }
  };

  const loadOpportunity = async () => {
    try {
      setFetching(true);

      const res = await fetch(`/api/odoo/crm/opportunities/${opportunityId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();
      const opportunity = json.result;

      setForm({
        name: opportunity.name || "",
        partner_id: opportunity.partner_id?.[0]?.toString() || "",
        email_from: opportunity.email_from || "",
        phone: opportunity.phone || "",
        expected_revenue: opportunity.expected_revenue?.toString() || "",
        probability: opportunity.probability?.toString() || "",
        user_id: opportunity.user_id?.[0]?.toString() || "",
        description: opportunity.description || "",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const url =
        mode === "create"
          ? "/api/odoo/crm/opportunities/create"
          : `/api/odoo/crm/opportunities/${opportunityId}/update`;

      const payload =
        mode === "create"
          ? {
              ...form,
              partner_id: Number(form.partner_id),
              expected_revenue: Number(form.expected_revenue),
              probability: Number(form.probability),
              user_id: Number(form.user_id),
            }
          : {
              id: opportunityId,
              ...form,
              partner_id: Number(form.partner_id),
              expected_revenue: Number(form.expected_revenue),
              probability: Number(form.probability),
              user_id: Number(form.user_id),
            };

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (json.result) {
        router.push("/dashboard/opportunities");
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
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {mode === "create" ? "Create Opportunity" : "Edit Opportunity"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">Manage opportunity information</p>
        </div>

        <button
          onClick={() => router.push("/dashboard/opportunities")}
          className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-2 text-sm cursor-pointer hover:bg-gray-50"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Opportunity Name
              </label>

              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Customer
              </label>

              <select
                name="partner_id"
                value={form.partner_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    partner_id: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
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
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                name="email_from"
                value={form.email_from}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone
              </label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Probability (%)
              </label>

              <input
                type="number"
                name="probability"
                step="0.01"
                min={0}
                max={100}
                value={form.probability}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Expected Revenue
              </label>

              <input
                type="number"
                name="expected_revenue"
                step="0.01"
                min={0}
                value={form.expected_revenue}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Salesperson
              </label>

              <select
                name="user_id"
                value={form.user_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    user_id: e.target.value,
                  })
                }
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              >
                <option value="">Select salesperson</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                rows={6}
                name="description"
                value={form.description}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/dashboard/opportunities")}
            className="rounded-2xl border border-gray-100 bg-white px-6 py-3 font-medium cursor-pointer hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 font-medium text-white transition cursor-pointer hover:bg-blue-700 disabled:opacity-50"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}

            <Save size={16} />

            {mode === "create" ? "Create Opportunity" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
