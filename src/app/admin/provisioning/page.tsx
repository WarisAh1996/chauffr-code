"use client";

import { createClient } from "@/lib/supabase";
import { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";

type Tab = "domains" | "pending";

type ProvisionedDomain = {
  id: string;
  domain: string;
};

type SignupRequest = {
  id: string;
  email: string;
  domain: string;
  created_at: string;
  status: string;
};

export default function ProvisioningPage() {
  const [activeTab, setActiveTab] = useState<Tab>("domains");
  const [domains, setDomains] = useState<ProvisionedDomain[]>([]);
  const [pendingRequests, setPendingRequests] = useState<SignupRequest[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchDomains = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("provisioned_domains")
        .select("id, domain")
        .order("domain", { ascending: true });
      if (err) {
        setError(err.message);
        setDomains([]);
        return;
      }
      setDomains(Array.isArray(data) ? (data as ProvisionedDomain[]) : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch domains");
      setDomains([]);
    }
  }, []);

  const fetchPendingRequests = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data, error: err } = await supabase
        .from("signup_requests")
        .select("id, email, domain, created_at, status")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      if (err) {
        setError(err.message);
        setPendingRequests([]);
        return;
      }
      setPendingRequests(
        Array.isArray(data) ? (data as SignupRequest[]) : []
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to fetch pending requests"
      );
      setPendingRequests([]);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([fetchDomains(), fetchPendingRequests()])
      .catch(() => setError("Failed to load data"))
      .finally(() => setLoading(false));
  }, [fetchDomains, fetchPendingRequests, activeTab]);

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    const domain = newDomain.trim().toLowerCase();
    if (!domain) return;
    setActionLoading("add");
    setError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase
        .from("provisioned_domains")
        .insert({ domain });
      if (err) {
        setError(err.message);
        setActionLoading(null);
        return;
      }
      setNewDomain("");
      await fetchDomains();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add domain");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveDomain = async (id: string) => {
    setActionLoading(id);
    setError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase
        .from("provisioned_domains")
        .delete()
        .eq("id", id);
      if (err) {
        setError(err.message);
        setActionLoading(null);
        return;
      }
      await fetchDomains();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to remove domain");
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (request: SignupRequest) => {
    setActionLoading(request.id);
    setError(null);
    try {
      const supabase = createClient();
      const { error: insertErr } = await supabase
        .from("provisioned_domains")
        .insert({ domain: request.domain });
      if (insertErr) {
        setError(insertErr.message);
        setActionLoading(null);
        return;
      }
      const { error: updateErr } = await supabase
        .from("signup_requests")
        .update({ status: "approved" })
        .eq("id", request.id);
      if (updateErr) {
        setError(updateErr.message);
        setActionLoading(null);
        return;
      }
      await fetchDomains();
      await fetchPendingRequests();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to approve request");
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          User Provisioning
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage provisioned domains and pending signup requests.
        </p>
      </header>

      {/* Tab Toggle */}
      <div className="mb-6 flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("domains")}
          className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "domains"
              ? "border-[#086a7c] text-[#086a7c]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Provisioned Domains
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("pending")}
          className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "pending"
              ? "border-[#086a7c] text-[#086a7c]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Pending Requests
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#086a7c] border-t-transparent" />
        </div>
      ) : activeTab === "domains" ? (
        /* Provisioned Domains Tab */
        <div>
          <form
            onSubmit={handleAddDomain}
            className="mb-6 flex gap-2"
          >
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="e.g. bcg.com"
              className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-slate-900 placeholder:text-slate-400 focus:border-[#086a7c] focus:outline-none focus:ring-2 focus:ring-[#086a7c]/20"
            />
            <button
              type="submit"
              disabled={!newDomain.trim() || actionLoading === "add"}
              className="flex items-center gap-2 rounded-lg bg-[#086a7c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#065a6a] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Domain
            </button>
          </form>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 font-semibold text-slate-900">
                    Domain
                  </th>
                  <th className="w-24 px-4 py-3 font-semibold text-slate-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {!domains || domains.length === 0 ? (
                  <tr>
                    <td
                      colSpan={2}
                      className="px-4 py-8 text-center text-slate-500"
                    >
                      No domains provisioned yet.
                    </td>
                  </tr>
                ) : (
                  domains.map((d) => (
                    <tr
                      key={d.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-4 py-3 text-slate-900">{d.domain}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleRemoveDomain(d.id)}
                          disabled={actionLoading === d.id}
                          className="flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Pending Requests Tab */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 font-semibold text-slate-900">Email</th>
                <th className="px-4 py-3 font-semibold text-slate-900">
                  Domain
                </th>
                <th className="px-4 py-3 font-semibold text-slate-900">Date</th>
                <th className="w-28 px-4 py-3 font-semibold text-slate-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {!pendingRequests || pendingRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No pending requests.
                  </td>
                </tr>
              ) : (
                pendingRequests.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-4 py-3 text-slate-900">{r.email}</td>
                    <td className="px-4 py-3 text-slate-900">{r.domain}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(r.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleApprove(r)}
                        disabled={actionLoading === r.id}
                        className="flex items-center gap-1 rounded-lg bg-[#086a7c] px-2 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#065a6a] disabled:opacity-50"
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
