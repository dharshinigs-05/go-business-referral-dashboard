import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { fetchReferralById } from "../api/client";
import { formatCurrency, formatDate } from "../utils/format";

export default function ReferralDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError("");
    setRow(null);

    fetchReferralById(id)
      .then((data) => {
        if (isActive) setRow(data);
      })
      .catch((err) => {
        if (isActive) setError(err.message || "Failed to load referral.");
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  const notFound = !loading && (error || !row);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-grow w-full max-w-container-max mx-auto px-md md:px-lg py-lg">
        {loading && (
          <p className="text-body-md text-on-surface-variant">Loading referral…</p>
        )}

        {notFound && (
          <div className="text-center py-xxl">
            <h1 className="text-headline-lg text-on-surface mb-md">Referral not found</h1>
            <Link to="/" className="text-primary text-label-md hover:underline">
              ← Back to dashboard
            </Link>
          </div>
        )}

        {!loading && !notFound && row && (
          <div className="max-w-2xl mx-auto bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-lg">
            <h1 className="text-headline-lg text-on-surface mb-xs">Referral Details</h1>
            <h2 className="text-headline-md text-primary mb-lg">{row.name}</h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-lg">
              <div>
                <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                  Referral ID
                </dt>
                <dd className="text-body-md text-on-surface">{row.id}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                  Service Name
                </dt>
                <dd className="text-body-md text-on-surface">{row.serviceName}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                  Date
                </dt>
                <dd className="text-body-md text-on-surface">{formatDate(row.date)}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-on-surface-variant uppercase mb-xs">
                  Profit
                </dt>
                <dd className="text-body-md text-on-surface">
                  {formatCurrency(row.profit)}
                </dd>
              </div>
            </dl>

            <Link
              to="/"
              className="inline-block mt-lg text-primary text-label-md hover:underline"
            >
              ← Back to dashboard
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
