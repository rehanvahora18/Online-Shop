
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  Mail,
  Calendar,
  UserCheck,
  UserX,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import API from "../../api/axios";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchCustomers() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("accounts/customers/");
      setCustomers(response.data);
    } catch (err) {
      console.error("Error loading customers:", err);
      setError(
        err.response?.status === 403
          ? "You do not have permission to view customers."
          : "Unable to load customers. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, []);

  const activeCustomers = customers.filter(
    (customer) => customer.is_active
  ).length;

  const inactiveCustomers = customers.length - activeCustomers;

  const filteredCustomers = useMemo(() => {
    const value = search.toLowerCase().trim();

    return customers.filter(
      (customer) =>
        (customer.username || "").toLowerCase().includes(value) ||
        (customer.email || "").toLowerCase().includes(value) ||
        String(customer.id).includes(value)
    );
  }, [customers, search]);

  function formatDate(date) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-[#F7F4EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 lg:py-12">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-5 mb-6 sm:mb-8">
          <div>
            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[2px] sm:tracking-[3px] text-[#B66A4B]">
              Administration / Customers
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#20201F] mt-2 sm:mt-3">
              Customer Management
            </h1>

            <p className="text-[#77736D] mt-2 text-xs sm:text-sm lg:text-base">
              View and monitor all registered customers in your store.
            </p>
          </div>

          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 bg-[#20201F] text-white rounded-xl text-sm font-medium hover:bg-[#B66A4B] disabled:opacity-50 transition"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Customers
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">

          {/* Total */}
          <div className="bg-white border border-[#D9D1C6] rounded-2xl p-4 sm:p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs sm:text-sm text-[#77736D]">
                  Total Customers
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[#20201F] mt-2">
                  {loading ? "—" : customers.length}
                </h2>

                <p className="text-[11px] sm:text-xs text-[#77736D] mt-2">
                  Registered accounts
                </p>
              </div>

              <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-[#F5E9E2] flex items-center justify-center">
                <Users size={21} className="text-[#B66A4B]" />
              </div>
            </div>
          </div>

          {/* Active */}
          <div className="bg-white border border-[#D9D1C6] rounded-2xl p-4 sm:p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs sm:text-sm text-[#77736D]">
                  Active Customers
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[#20201F] mt-2">
                  {loading ? "—" : activeCustomers}
                </h2>

                <p className="text-[11px] sm:text-xs text-[#77736D] mt-2">
                  Currently active accounts
                </p>
              </div>

              <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-[#E9F2EB] flex items-center justify-center">
                <UserCheck size={21} className="text-[#477B55]" />
              </div>
            </div>
          </div>

          {/* Inactive */}
          <div className="bg-white border border-[#D9D1C6] rounded-2xl p-4 sm:p-5 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs sm:text-sm text-[#77736D]">
                  Inactive Customers
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold text-[#20201F] mt-2">
                  {loading ? "—" : inactiveCustomers}
                </h2>

                <p className="text-[11px] sm:text-xs text-[#77736D] mt-2">
                  Inactive accounts
                </p>
              </div>

              <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-[#F5EAEA] flex items-center justify-center">
                <UserX size={21} className="text-[#A65B55]" />
              </div>
            </div>
          </div>
        </div>

        {/* Customer Directory */}
        <div className="bg-white border border-[#D9D1C6] rounded-2xl overflow-hidden">

          {/* Directory Header */}
          <div className="p-4 sm:p-5 lg:p-6 border-b border-[#EAE5DE]">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#20201F]">
                  Customer Directory
                </h2>

                <p className="text-xs sm:text-sm text-[#77736D] mt-1">
                  Customer information and registration details
                </p>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99938A]"
                />

                <input
                  type="text"
                  placeholder="Search name, email or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#F7F4EF] border border-[#D9D1C6] rounded-xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[#B66A4B] focus:ring-2 focus:ring-[#B66A4B]/10"
                />
              </div>
            </div>
          </div>

          {/* Results Count */}
          {!loading && !error && (
            <div className="px-4 sm:px-6 py-3 bg-[#FBFAF8] border-b border-[#EAE5DE]">
              <p className="text-xs text-[#77736D]">
                Showing{" "}
                <span className="font-semibold text-[#20201F]">
                  {filteredCustomers.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#20201F]">
                  {customers.length}
                </span>{" "}
                customers
              </p>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="py-16 sm:py-20 text-center">
              <RefreshCw
                size={28}
                className="mx-auto text-[#B66A4B] animate-spin"
              />
              <p className="text-sm text-[#77736D] mt-4">
                Loading customer information...
              </p>
            </div>
          ) : error ? (
            /* Error */
            <div className="py-16 sm:py-20 px-5 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#F5EAEA] flex items-center justify-center">
                <Users size={25} className="text-[#A65B55]" />
              </div>

              <h3 className="text-base sm:text-lg font-semibold mt-4 text-[#20201F]">
                Unable to Load Customers
              </h3>

              <p className="text-sm text-[#77736D] mt-2 max-w-md mx-auto">
                {error}
              </p>

              <button
                onClick={fetchCustomers}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#20201F] text-white text-sm hover:bg-[#B66A4B] transition"
              >
                Try Again
              </button>
            </div>
          ) : filteredCustomers.length === 0 ? (
            /* Empty State */
            <div className="py-16 sm:py-20 px-5 text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-full bg-[#F5E9E2] flex items-center justify-center">
                <Users size={28} className="text-[#B66A4B]" />
              </div>

              <h3 className="text-base sm:text-lg font-semibold mt-4 text-[#20201F]">
                {search ? "No Matching Customers" : "No Customers Yet"}
              </h3>

              <p className="text-xs sm:text-sm text-[#77736D] mt-2">
                {search
                  ? "Try searching with a different name, email or customer ID."
                  : "Registered customers will appear here."}
              </p>

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="mt-4 text-sm font-medium text-[#B66A4B] hover:underline"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Mobile Customer Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 sm:p-4 lg:hidden">
                {filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="border border-[#EAE5DE] rounded-xl p-4 bg-white hover:bg-[#FBFAF8] transition min-w-0"
                  >
                    {/* Customer Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 shrink-0 rounded-full bg-[#F5E9E2] flex items-center justify-center text-[#B66A4B] font-semibold">
                        {(customer.username || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#20201F] truncate">
                          {customer.username || "Unknown"}
                        </p>

                        <p className="text-xs text-[#99938A] mt-1">
                          Customer #{customer.id}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] sm:text-xs font-medium ${
                          customer.is_active
                            ? "bg-[#E9F2EB] text-[#477B55]"
                            : "bg-[#F5EAEA] text-[#A65B55]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            customer.is_active
                              ? "bg-[#477B55]"
                              : "bg-[#A65B55]"
                          }`}
                        />
                        {customer.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="border-t border-[#EAE5DE] mt-4 pt-3 space-y-3">
                      <div className="flex items-start gap-2 text-xs sm:text-sm text-[#77736D] min-w-0">
                        <Mail
                          size={15}
                          className="text-[#B66A4B] shrink-0 mt-0.5"
                        />
                        <span className="break-all">
                          {customer.email || "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs sm:text-sm text-[#77736D]">
                        <Calendar
                          size={15}
                          className="text-[#B66A4B] shrink-0"
                        />
                        <span>
                          Registered: {formatDate(customer.date_joined)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#FBFAF8] text-xs uppercase tracking-wider text-[#77736D]">
                    <tr>
                      <th className="px-5 xl:px-6 py-4 font-semibold">
                        Customer
                      </th>

                      <th className="px-5 xl:px-6 py-4 font-semibold">
                        Customer ID
                      </th>

                      <th className="px-5 xl:px-6 py-4 font-semibold">
                        Email Address
                      </th>

                      <th className="px-5 xl:px-6 py-4 font-semibold">
                        Registered On
                      </th>

                      <th className="px-5 xl:px-6 py-4 font-semibold">
                        Account Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#EAE5DE]">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="hover:bg-[#FBFAF8] transition"
                      >
                        <td className="px-5 xl:px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 shrink-0 rounded-full bg-[#F5E9E2] flex items-center justify-center text-[#B66A4B] font-semibold">
                              {(customer.username || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#20201F]">
                                {customer.username || "Unknown"}
                              </p>

                              <p className="text-xs text-[#99938A] mt-1">
                                Store Customer
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 xl:px-6 py-5">
                          <span className="text-sm font-medium text-[#77736D]">
                            #{customer.id}
                          </span>
                        </td>

                        <td className="px-5 xl:px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-[#77736D]">
                            <Mail
                              size={15}
                              className="text-[#B66A4B] shrink-0"
                            />
                            <span className="break-all">
                              {customer.email || "—"}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 xl:px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-[#77736D]">
                            <Calendar
                              size={15}
                              className="text-[#B66A4B] shrink-0"
                            />
                            {formatDate(customer.date_joined)}
                          </div>
                        </td>

                        <td className="px-5 xl:px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                              customer.is_active
                                ? "bg-[#E9F2EB] text-[#477B55]"
                                : "bg-[#F5EAEA] text-[#A65B55]"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                customer.is_active
                                  ? "bg-[#477B55]"
                                  : "bg-[#A65B55]"
                              }`}
                            />
                            {customer.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Footer */}
          {!loading && !error && customers.length > 0 && (
            <div className="px-4 sm:px-6 py-4 border-t border-[#EAE5DE] flex items-start gap-2 text-[11px] sm:text-xs text-[#77736D]">
              <ShieldCheck
                size={15}
                className="text-[#B66A4B] shrink-0 mt-0.5"
              />
              <span>
                Customer information is visible to authorized administrators only.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
