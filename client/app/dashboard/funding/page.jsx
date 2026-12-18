
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const API_URL = "http://localhost:5000/api";

export default function FundingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [user, setUser] = useState(null);
  const [fundings, setFundings] = useState([]);
  const [totalFunding, setTotalFunding] = useState(0);

  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("bloodbondhu-token");
    const loggedUser = JSON.parse(
      localStorage.getItem("bloodbondhu-user") || "null"
    );

    if (!token || !loggedUser) {
      router.replace("/");
      return;
    }

    setUser(loggedUser);

    if (searchParams.get("payment") === "cancelled") {
      setMessage("Payment was cancelled. You can try again.");
      window.history.replaceState({}, "", "/dashboard/funding");
    }

    fetchFundings(token);
  }, [router, searchParams]);

  const fetchFundings = async (token) => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/fundings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load funding records.");
      }

      setFundings(data.fundings || []);
      setTotalFunding(data.totalFunding || 0);
    } catch (err) {
      setError(err.message || "Unable to load funding history.");
    } finally {
      setLoading(false);
    }
  };

  const handleGiveFund = async (e) => {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setError("Please enter a valid amount.");
      return;
    }

    if (numericAmount > 1000000) {
      setError("Maximum funding amount is ৳10,00,000.");
      return;
    }

    try {
      setPaymentLoading(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("bloodbondhu-token");

      const response = await fetch(
        `${API_URL}/fundings/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: numericAmount,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to start payment.");
      }

      if (!data.url) {
        throw new Error("Payment checkout URL was not received.");
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(err.message || "Payment could not be started.");
      setPaymentLoading(false);
    }
  };

  const formatAmount = (value) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 2,
    }).format(value || 0);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (!user || loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loader}></div>
        <p>Loading funding information...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.container}>
        <aside style={styles.sidebar}>
          <div style={styles.sidebarTitle}>
            {user.role === "admin"
              ? "ADMIN PANEL"
              : user.role === "volunteer"
              ? "VOLUNTEER PANEL"
              : "DONOR PANEL"}
          </div>

          <Link href="/dashboard" style={styles.sideLink}>
            Overview
          </Link>

          <Link
            href="/dashboard/funding"
            style={{ ...styles.sideLink, ...styles.activeLink }}
          >
            Funding
          </Link>

          <Link
            href="/dashboard/all-blood-donation-request"
            style={styles.sideLink}
          >
            {user.role === "admin" || user.role === "volunteer"
              ? "All Donation Requests"
              : "My Donation Requests"}
          </Link>

          {user.role === "admin" && (
            <Link href="/dashboard/all-users" style={styles.sideLink}>
              All Users
            </Link>
          )}

          <Link href="/dashboard/profile" style={styles.sideLink}>
            My Profile
          </Link>
        </aside>

        <main style={styles.main}>
          <div style={styles.header}>
            <div>
              <p style={styles.breadcrumb}>Dashboard / Funding</p>
              <h1 style={styles.heading}>Funding</h1>
              <p style={styles.subtitle}>
                Support BloodBondhu and help us save more lives.
              </p>
            </div>

            <button
              onClick={() => {
                setShowModal(true);
                setError("");
                setMessage("");
              }}
              style={styles.primaryButton}
            >
              + Give Fund
            </button>
          </div>

          {error && (
            <div style={styles.errorMessage}>
              {error}
              <button
                onClick={() => setError("")}
                style={styles.closeMessage}
              >
                ×
              </button>
            </div>
          )}

          {message && (
            <div style={styles.successMessage}>
              {message}
              <button
                onClick={() => setMessage("")}
                style={styles.closeMessage}
              >
                ×
              </button>
            </div>
          )}

          <section style={styles.totalCard}>
            <div style={styles.totalIcon}>৳</div>

            <div>
              <p style={styles.totalLabel}>TOTAL FUNDS RECEIVED</p>
              <h2 style={styles.totalAmount}>
                {formatAmount(totalFunding)}
              </h2>
              <p style={styles.totalDescription}>
                Total successful contributions from all users.
              </p>
            </div>
          </section>

          <section style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Funding History</h2>
                <p style={styles.tableSubtitle}>
                  All successful funding transactions.
                </p>
              </div>

              <span style={styles.countBadge}>
                {fundings.length} Contributions
              </span>
            </div>

            {fundings.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>৳</div>
                <h3>No Funding Yet</h3>
                <p>
                  Be the first person to support BloodBondhu.
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  style={styles.primaryButton}
                >
                  Give First Fund
                </button>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>#</th>
                      <th style={styles.th}>User</th>
                      <th style={styles.th}>Email</th>
                      <th style={styles.th}>Fund Amount</th>
                      <th style={styles.th}>Funding Date</th>
                      <th style={styles.th}>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {fundings.map((fund, index) => (
                      <tr key={fund._id}>
                        <td style={styles.td}>{index + 1}</td>

                        <td style={styles.td}>
                          <div style={styles.userCell}>
                            {fund.user?.avatar ? (
                              <img
                                src={fund.user.avatar}
                                alt={fund.name}
                                style={styles.avatar}
                              />
                            ) : (
                              <div style={styles.avatarPlaceholder}>
                                {(fund.name || "U").charAt(0).toUpperCase()}
                              </div>
                            )}

                            <strong>
                              {fund.name || fund.user?.name || "Unknown User"}
                            </strong>
                          </div>
                        </td>

                        <td style={styles.td}>
                          {fund.email || fund.user?.email || "N/A"}
                        </td>

                        <td style={styles.amountCell}>
                          {formatAmount(fund.amount)}
                        </td>

                        <td style={styles.td}>
                          {formatDate(fund.createdAt)}
                        </td>

                        <td style={styles.td}>
                          <span style={styles.paidBadge}>
                            Paid
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {showModal && (
        <div
          style={styles.modalOverlay}
          onClick={() => {
            if (!paymentLoading) setShowModal(false);
          }}
        >
          <div
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              disabled={paymentLoading}
              style={styles.modalClose}
            >
              ×
            </button>

            <div style={styles.modalIcon}>৳</div>

            <h2 style={styles.modalTitle}>Give Fund</h2>

            <p style={styles.modalSubtitle}>
              Your contribution can help save lives.
            </p>

            <form onSubmit={handleGiveFund}>
              <label style={styles.label}>Funding Amount (BDT)</label>

              <div style={styles.amountInputWrapper}>
                <span style={styles.currencySymbol}>৳</span>

                <input
                  type="number"
                  min="1"
                  max="1000000"
                  step="1"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  style={styles.amountInput}
                  required
                  disabled={paymentLoading}
                />
              </div>

              {error && (
                <p style={styles.modalError}>{error}</p>
              )}

              <div style={styles.paymentNote}>
                <span>🔒</span>
                <span>
                  Secure payment powered by Stripe Checkout.
                </span>
              </div>

              <button
                type="submit"
                disabled={paymentLoading}
                style={{
                  ...styles.payButton,
                  opacity: paymentLoading ? 0.7 : 1,
                }}
              >
                {paymentLoading
                  ? "Redirecting to Payment..."
                  : "Continue to Payment"}
              </button>
            </form>

            <p style={styles.secureText}>
              Your payment information is processed securely.
            </p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fa",
    color: "#252a34",
  },
  container: {
    maxWidth: "1450px",
    margin: "0 auto",
    padding: "28px 24px 50px",
    display: "grid",
    gridTemplateColumns: "245px minmax(0, 1fr)",
    gap: "24px",
    alignItems: "start",
  },
  sidebar: {
    background: "#fff",
    borderRadius: "14px",
    padding: "22px 15px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    position: "sticky",
    top: "20px",
  },
  sidebarTitle: {
    fontSize: "12px",
    fontWeight: "800",
    letterSpacing: "1.5px",
    color: "#9ca3af",
    padding: "5px 12px 14px",
  },
  sideLink: {
    padding: "12px",
    borderRadius: "9px",
    color: "#596273",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "600",
  },
  activeLink: {
    background: "#fff0f2",
    color: "#c92345",
  },
  main: {
    minWidth: 0,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "24px",
  },
  breadcrumb: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: "0 0 8px",
  },
  heading: {
    fontSize: "28px",
    fontWeight: "800",
    margin: "0 0 7px",
  },
  subtitle: {
    fontSize: "14px",
    color: "#858c99",
    margin: 0,
  },
  primaryButton: {
    border: "none",
    background: "#c92345",
    color: "#fff",
    padding: "12px 20px",
    borderRadius: "9px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },
  totalCard: {
    background: "linear-gradient(120deg, #c92345, #e34b65)",
    borderRadius: "16px",
    padding: "28px",
    display: "flex",
    alignItems: "center",
    gap: "20px",
    color: "#fff",
    marginBottom: "24px",
    boxShadow: "0 10px 25px rgba(201,35,69,0.15)",
  },
  totalIcon: {
    width: "65px",
    height: "65px",
    borderRadius: "16px",
    background: "rgba(255,255,255,0.18)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "35px",
    fontWeight: "800",
  },
  totalLabel: {
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "1.4px",
    margin: "0 0 8px",
    opacity: 0.85,
  },
  totalAmount: {
    fontSize: "32px",
    fontWeight: "900",
    margin: "0 0 6px",
  },
  totalDescription: {
    fontSize: "12px",
    margin: 0,
    opacity: 0.85,
  },
  tableCard: {
    background: "#fff",
    borderRadius: "14px",
    padding: "24px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "22px",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "800",
    margin: "0 0 6px",
  },
  tableSubtitle: {
    fontSize: "12px",
    color: "#9299a5",
    margin: 0,
  },
  countBadge: {
    background: "#fff0f2",
    color: "#c92345",
    padding: "8px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "800",
  },
  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "750px",
  },
  th: {
    padding: "14px 12px",
    background: "#fafafa",
    color: "#858c99",
    fontSize: "11px",
    fontWeight: "800",
    whiteSpace: "nowrap",
    borderBottom: "1px solid #eee",
  },
  td: {
    padding: "15px 12px",
    fontSize: "12px",
    color: "#596273",
    borderBottom: "1px solid #f0f1f3",
    whiteSpace: "nowrap",
  },
  userCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#303744",
  },
  avatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    objectFit: "cover",
  },
  avatarPlaceholder: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "#fff0f2",
    color: "#c92345",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },
  amountCell: {
    padding: "15px 12px",
    fontSize: "13px",
    fontWeight: "800",
    color: "#15803d",
    borderBottom: "1px solid #f0f1f3",
    whiteSpace: "nowrap",
  },
  paidBadge: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "800",
  },
  emptyState: {
    textAlign: "center",
    padding: "55px 15px",
    color: "#858c99",
  },
  emptyIcon: {
    width: "60px",
    height: "60px",
    margin: "0 auto 15px",
    background: "#fff0f2",
    color: "#c92345",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "30px",
    fontWeight: "800",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.65)",
    backdropFilter: "blur(5px)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modal: {
    width: "100%",
    maxWidth: "430px",
    background: "#fff",
    borderRadius: "18px",
    padding: "32px",
    position: "relative",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  modalClose: {
    position: "absolute",
    right: "16px",
    top: "12px",
    border: "none",
    background: "transparent",
    fontSize: "27px",
    color: "#9299a5",
    cursor: "pointer",
  },
  modalIcon: {
    width: "55px",
    height: "55px",
    background: "#fff0f2",
    color: "#c92345",
    borderRadius: "15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "30px",
    fontWeight: "900",
    marginBottom: "17px",
  },
  modalTitle: {
    fontSize: "23px",
    fontWeight: "900",
    margin: "0 0 7px",
  },
  modalSubtitle: {
    color: "#858c99",
    fontSize: "13px",
    margin: "0 0 25px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "700",
    marginBottom: "9px",
    color: "#303744",
  },
  amountInputWrapper: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "0 14px",
    marginBottom: "18px",
  },
  currencySymbol: {
    fontSize: "19px",
    fontWeight: "800",
    color: "#c92345",
  },
  amountInput: {
    width: "100%",
    padding: "14px 10px",
    border: "none",
    outline: "none",
    fontSize: "17px",
    color: "#252a34",
  },
  paymentNote: {
    display: "flex",
    gap: "9px",
    alignItems: "center",
    padding: "12px",
    background: "#f7f8fa",
    borderRadius: "9px",
    color: "#596273",
    fontSize: "11px",
    marginBottom: "18px",
  },
  payButton: {
    width: "100%",
    padding: "14px",
    background: "#c92345",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
  },
  secureText: {
    textAlign: "center",
    fontSize: "10px",
    color: "#9ca3af",
    margin: "15px 0 0",
  },
  modalError: {
    color: "#dc2626",
    fontSize: "12px",
    margin: "-8px 0 12px",
  },
  errorMessage: {
    padding: "13px 16px",
    background: "#fee2e2",
    color: "#b91c1c",
    borderRadius: "9px",
    marginBottom: "18px",
    fontSize: "13px",
    display: "flex",
    justifyContent: "space-between",
  },
  successMessage: {
    padding: "13px 16px",
    background: "#dcfce7",
    color: "#15803d",
    borderRadius: "9px",
    marginBottom: "18px",
    fontSize: "13px",
    display: "flex",
    justifyContent: "space-between",
  },
  closeMessage: {
    border: "none",
    background: "transparent",
    fontSize: "18px",
    cursor: "pointer",
    color: "inherit",
  },
  loadingPage: {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "15px",
    color: "#596273",
  },
  loader: {
    width: "36px",
    height: "36px",
    border: "4px solid #f3d5dc",
    borderTop: "4px solid #c92345",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
};
