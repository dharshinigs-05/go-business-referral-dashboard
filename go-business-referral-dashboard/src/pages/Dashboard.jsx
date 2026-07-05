import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { fetchReferrals } from "../api/client";
import { formatCurrency, formatDate } from "../utils/format";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

export default function Dashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [metrics, setMetrics] = useState([]);
  const [serviceSummary, setServiceSummary] = useState(null);
  const [referral, setReferral] = useState(null);
  const [referrals, setReferrals] = useState([]);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("desc");
  const [page, setPage] = useState(1);
  const [copiedField, setCopiedField] = useState("");

  const loadData = useCallback(async (searchTerm, sortOrder) => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchReferrals({ search: searchTerm, sort: sortOrder });
      setMetrics(result.metrics);
      setServiceSummary(result.serviceSummary);
      setReferral(result.referral);
      setReferrals(result.referrals);
    } catch (err) {
      setError(err.message || "Failed to load referrals.");
      setReferrals([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const delay = search ? SEARCH_DEBOUNCE_MS : 0;
    const handle = setTimeout(() => {
      setPage(1);
      loadData(search, sort);
    }, delay);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, sort]);

  const totalPages = Math.max(1, Math.ceil(referrals.length / PAGE_SIZE));

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return referrals.slice(start, start + PAGE_SIZE);
  }, [referrals, page]);

  const from = referrals.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, referrals.length);

  async function handleCopy(text, field) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      // Clipboard API may be unavailable (e.g. insecure context); fail silently.
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(""), 1500);
  }

  function goToReferral(id) {
    navigate(`/referral/${id}`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-grow w-full max-w-container-max mx-auto px-md md:px-lg py-lg">
        <header className="mb-lg">
          <h1 className="text-display-sm text-on-surface mb-xs">Referral Dashboard</h1>
          <p className="text-body-md text-on-surface-variant">
            Track your referrals, earnings, and partner activity in one place.
          </p>
        </header>

        {loading && (
          <p className="text-body-md text-on-surface-variant mb-lg">Loading dashboard…</p>
        )}

        {!loading && error && (
          <p
            role="alert"
            className="text-body-md text-on-error bg-error-container border border-error rounded-md px-md py-sm mb-lg"
          >
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            {/* Overview */}
            <section
              role="region"
              aria-label="Overview metrics"
              className="mb-lg"
            >
              <h2 className="text-headline-sm text-on-surface mb-md">Overview</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
                {metrics.length === 0 && (
                  <p className="text-body-sm text-on-surface-variant">No metrics available.</p>
                )}
                {metrics.map((metric) => (
                  <div
                    key={metric.id ?? metric.label}
                    className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm"
                  >
                    <p className="text-label-md text-on-surface-variant uppercase tracking-wide mb-xs">
                      {metric.label}
                    </p>
                    <p className="text-metric-xl text-on-surface">{metric.value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Service summary + Share referral */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-lg mb-lg">
              <div
                aria-label="Service summary"
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm"
              >
                <h2 className="text-headline-sm text-on-surface mb-md">Service summary</h2>
                {serviceSummary ? (
                  <dl className="grid grid-cols-2 gap-md">
                    <div>
                      <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                        Service
                      </dt>
                      <dd className="text-body-md text-on-surface">
                        {serviceSummary.service}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                        Your Referrals
                      </dt>
                      <dd className="text-body-md text-on-surface">
                        {serviceSummary.yourReferrals}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                        Active Referrals
                      </dt>
                      <dd className="text-body-md text-on-surface">
                        {serviceSummary.activeReferrals}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                        Total Ref. Earnings
                      </dt>
                      <dd className="text-body-md text-on-surface">
                        {serviceSummary.totalRefEarnings}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    No service summary available.
                  </p>
                )}
              </div>

              <div
                aria-label="Share referral"
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm"
              >
                <h2 className="text-headline-sm text-on-surface mb-md">
                  Refer friends and earn more
                </h2>

                <div className="flex flex-col gap-md">
                  <div>
                    <label
                      htmlFor="referral-link"
                      className="text-label-md text-on-surface-variant mb-xs block"
                    >
                      Your Referral Link
                    </label>
                    <div className="flex gap-sm">
                      <input
                        id="referral-link"
                        type="text"
                        readOnly
                        value={referral?.link || ""}
                        className="flex-grow border border-outline rounded-md px-md py-sm text-body-md text-primary bg-surface-container-low outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleCopy(referral?.link, "link")}
                        className="px-md py-sm rounded-md border border-outline-variant text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                      >
                        {copiedField === "link" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="referral-code"
                      className="text-label-md text-on-surface-variant mb-xs block"
                    >
                      Your Referral Code
                    </label>
                    <div className="flex gap-sm">
                      <input
                        id="referral-code"
                        type="text"
                        readOnly
                        value={referral?.code || ""}
                        className="flex-grow border border-outline rounded-md px-md py-sm text-body-md text-primary bg-surface-container-low outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleCopy(referral?.code, "code")}
                        className="px-md py-sm rounded-md border border-outline-variant text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                      >
                        {copiedField === "code" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* All referrals */}
            <section className="mb-lg">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-md mb-md">
                  <h2 className="text-headline-sm text-on-surface">All referrals</h2>

                  <div className="flex flex-col sm:flex-row gap-md">
                    <input
                      type="text"
                      aria-label="Search referrals"
                      placeholder="Name or service…"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      className="border border-outline rounded-md px-md py-sm text-body-md text-on-surface bg-surface-container-lowest outline-none focus:border-primary transition-colors min-w-[220px]"
                    />

                    <label className="flex items-center gap-sm text-label-md text-on-surface-variant">
                      Sort by date
                      <select
                        value={sort}
                        onChange={(event) => setSort(event.target.value)}
                        className="border border-outline rounded-md px-sm py-sm text-body-sm text-on-surface bg-surface-container-lowest outline-none focus:border-primary transition-colors"
                      >
                        <option value="desc">Newest first</option>
                        <option value="asc">Oldest first</option>
                      </select>
                    </label>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container-low">
                        <th className="py-sm px-md text-label-md text-on-surface-variant">
                          Name
                        </th>
                        <th className="py-sm px-md text-label-md text-on-surface-variant">
                          Service
                        </th>
                        <th className="py-sm px-md text-label-md text-on-surface-variant">
                          Date
                        </th>
                        <th className="py-sm px-md text-label-md text-on-surface-variant text-right">
                          Profit
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-lg px-md text-center text-body-md text-on-surface-variant"
                          >
                            No matching entries
                          </td>
                        </tr>
                      )}
                      {pageRows.map((row) => (
                        <tr
                          key={row.id}
                          tabIndex={0}
                          role="button"
                          onClick={() => goToReferral(row.id)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              goToReferral(row.id);
                            }
                          }}
                          className="border-b border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer"
                        >
                          <td className="py-sm px-md text-body-md text-on-surface">
                            {row.name}
                          </td>
                          <td className="py-sm px-md text-body-md text-on-surface-variant">
                            {row.serviceName}
                          </td>
                          <td className="py-sm px-md text-body-md text-on-surface-variant">
                            {formatDate(row.date)}
                          </td>
                          <td className="py-sm px-md text-body-md text-on-surface text-right">
                            {formatCurrency(row.profit)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-md mt-md pt-md border-t border-outline-variant">
                  <p className="text-body-sm text-on-surface-variant">
                    Showing {from}–{to} of {referrals.length} entries
                  </p>

                  <div className="flex items-center gap-sm">
                    <button
                      type="button"
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={page === 1}
                      className="px-md py-xs rounded-md border border-outline-variant text-label-md text-on-surface disabled:opacity-40 disabled:cursor-not-allowed hover:border-primary hover:text-primary transition-colors"
                    >
                      Previous
                    </button>

                    {totalPages > 1 &&
                      Array.from({ length: totalPages }, (_, index) => index + 1).map(
                        (pageNumber) => (
                          <button
                            key={pageNumber}
                            type="button"
                            onClick={() => setPage(pageNumber)}
                            aria-current={pageNumber === page ? "page" : undefined}
                            className={`w-9 h-9 rounded-md text-label-md transition-colors ${
                              pageNumber === page
                                ? "bg-primary text-on-primary"
                                : "border border-outline-variant text-on-surface hover:border-primary hover:text-primary"
                            }`}
                          >
                            {pageNumber}
                          </button>
                        )
                      )}

                    <button
                      type="button"
                      onClick={() =>
                        setPage((current) => Math.min(totalPages, current + 1))
                      }
                      disabled={page === totalPages}
                      className="px-md py-xs rounded-md border border-outline-variant text-label-md text-on-surface disabled:opacity-40 disabled:cursor-not-allowed hover:border-primary hover:text-primary transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
