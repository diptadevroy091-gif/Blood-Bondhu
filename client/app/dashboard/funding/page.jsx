
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const API_URL = "http://localhost:5000/api";

export default function FundingPage() {
  const router = useRouter();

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

    let loggedUser = null;

    try {
      loggedUser = JSON.parse(
        localStorage.getItem("bloodbondhu-user") || "null"
      );
    } catch {
      loggedUser = null;
    }

    if (!token || !loggedUser) {
      router.replace("/");
      setLoading(false);
      return;
    }

    setUser(loggedUser);

    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.get("payment") === "cancelled") {
      setMessage("Payment was cancelled. You can try again.");
      window.history.replaceState({}, "", "/dashboard/funding");
    }

    fetchFundings(token);
  }, [router]);

  const fetchFundings = async (token) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/fundings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load funding records."
        );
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

      if (!token) {
        throw new Error("Please login before making a payment.");
      }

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
      <div className="funding-loading">
        <div className="funding-loader"></div>
        <p>Loading funding information...</p>

        <style jsx>{`
          .funding-loading {
            min-height: 70vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 15px;
            color: #596273;
          }

          .funding-loader {
            width: 36px;
            height: 36px;
            border: 4px solid #f3d5dc;
            border-top: 4px solid #c92345;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="funding-page">
      <Navbar />

      <div className="funding-container">
        <aside className="funding-sidebar">
          <div className="sidebar-title">
            {user.role === "admin"
              ? "ADMIN PANEL"
              : user.role === "volunteer"
              ? "VOLUNTEER PANEL"
              : "DONOR PANEL"}
          </div>

          <Link href="/dashboard" className="side-link">
            Overview
          </Link>

          <Link
            href="/dashboard/funding"
            className="side-link active-link"
          >
            Funding
          </Link>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="side-link"
          >
            {user.role === "admin" || user.role === "volunteer"
              ? "All Donation Requests"
              : "My Donation Requests"}
          </Link>

          {user.role === "admin" && (
            <Link href="/dashboard/all-users" className="side-link">
              All Users
            </Link>
          )}

          <Link href="/dashboard/profile" className="side-link">
            My Profile
          </Link>
        </aside>

        <main className="funding-main">
          <div className="funding-header">
            <div>
              <p className="breadcrumb">Dashboard / Funding</p>
              <h1 className="page-heading">Funding</h1>
              <p className="page-subtitle">
                Support BloodBondhu and help us save more lives.
              </p>
            </div>

            <button
              onClick={() => {
                setShowModal(true);
                setError("");
                setMessage("");
              }}
              className="primary-button"
            >
              + Give Fund
            </button>
          </div>

          {error && !showModal && (
            <div className="error-message">
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {message && (
            <div className="success-message">
              {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          <section className="total-card">
            <div className="total-icon">৳</div>

            <div className="total-content">
              <p className="total-label">TOTAL FUNDS RECEIVED</p>

              <h2 className="total-amount">
                {formatAmount(totalFunding)}
              </h2>

              <p className="total-description">
                Total successful contributions from all users.
              </p>
            </div>
          </section>

          <section className="table-card">
            <div className="table-header">
              <div>
                <h2 className="section-title">Funding History</h2>
                <p className="table-subtitle">
                  All successful funding transactions.
                </p>
              </div>

              <span className="count-badge">
                {fundings.length} Contributions
              </span>
            </div>

            {fundings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">৳</div>
                <h3>No Funding Yet</h3>
                <p>
                  Be the first person to support BloodBondhu.
                </p>

                <button
                  onClick={() => setShowModal(true)}
                  className="primary-button"
                >
                  Give First Fund
                </button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="funding-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>User</th>
                      <th>Email</th>
                      <th>Fund Amount</th>
                      <th>Funding Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {fundings.map((fund, index) => (
                      <tr key={fund._id}>
                        <td>{index + 1}</td>

                        <td>
                          <div className="user-cell">
                            {fund.user?.avatar ? (
                              <img
                                src={fund.user.avatar}
                                alt={fund.name || "User"}
                                className="user-avatar"
                              />
                            ) : (
                              <div className="avatar-placeholder">
                                {(fund.name || "U")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            )}

                            <strong>
                              {fund.name ||
                                fund.user?.name ||
                                "Unknown User"}
                            </strong>
                          </div>
                        </td>

                        <td>
                          {fund.email || fund.user?.email || "N/A"}
                        </td>

                        <td className="amount-cell">
                          {formatAmount(fund.amount)}
                        </td>

                        <td>{formatDate(fund.createdAt)}</td>

                        <td>
                          <span className="paid-badge">Paid</span>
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
          className="modal-overlay"
          onClick={() => {
            if (!paymentLoading) setShowModal(false);
          }}
        >
          <div
            className="funding-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              disabled={paymentLoading}
              className="modal-close"
            >
              ×
            </button>

            <div className="modal-icon">৳</div>

            <h2 className="modal-title">Give Fund</h2>

            <p className="modal-subtitle">
              Your contribution can help save lives.
            </p>

            <form onSubmit={handleGiveFund}>
              <label className="form-label">
                Funding Amount (BDT)
              </label>

              <div className="amount-input-wrapper">
                <span className="currency-symbol">৳</span>

                <input
                  type="number"
                  min="1"
                  max="1000000"
                  step="1"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  disabled={paymentLoading}
                />
              </div>

              {error && (
                <p className="modal-error">{error}</p>
              )}

              <div className="payment-note">
                <span>🔒</span>
                <span>
                  Secure payment powered by Stripe Checkout.
                </span>
              </div>

              <button
                type="submit"
                disabled={paymentLoading}
                className="pay-button"
              >
                {paymentLoading
                  ? "Redirecting to Payment..."
                  : "Continue to Payment"}
              </button>
            </form>

            <p className="secure-text">
              Your payment information is processed securely.
            </p>
          </div>
        </div>
      )}

      <Footer />

      <style jsx global>{`
        .funding-page {
          min-height: 100vh;
          background: #f7f8fa;
          color: #252a34;
        }

        .funding-container {
          width: 100%;
          max-width: 1450px;
          margin: 0 auto;
          padding: 28px 24px 50px;
          display: grid;
          grid-template-columns: 245px minmax(0, 1fr);
          gap: 24px;
          align-items: start;
          box-sizing: border-box;
        }

        .funding-sidebar {
          background: #fff;
          border-radius: 14px;
          padding: 22px 15px;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          gap: 8px;
          position: sticky;
          top: 20px;
          min-width: 0;
        }

        .sidebar-title {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          color: #9ca3af;
          padding: 5px 12px 14px;
        }

        .side-link {
          display: block;
          padding: 12px;
          border-radius: 9px;
          color: #596273;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition: 0.2s;
        }

        .side-link:hover {
          background: #fff0f2;
          color: #c92345;
        }

        .active-link {
          background: #fff0f2;
          color: #c92345;
        }

        .funding-main {
          min-width: 0;
          width: 100%;
        }

        .funding-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .breadcrumb {
          font-size: 12px;
          color: #9ca3af;
          margin: 0 0 8px;
        }

        .page-heading {
          font-size: 28px;
          font-weight: 800;
          margin: 0 0 7px;
        }

        .page-subtitle {
          font-size: 14px;
          color: #858c99;
          margin: 0;
        }

        .primary-button {
          border: none;
          background: #c92345;
          color: #fff;
          padding: 12px 20px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .primary-button:hover {
          background: #a91d3a;
          transform: translateY(-1px);
        }

        .total-card {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          background: linear-gradient(120deg, #c92345, #e34b65);
          border-radius: 16px;
          padding: 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          color: #fff;
          margin-bottom: 24px;
          box-shadow: 0 10px 25px rgba(201, 35, 69, 0.15);
          overflow: hidden;
        }

        .total-icon {
          width: 65px;
          height: 65px;
          flex: 0 0 65px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.18);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 35px;
          font-weight: 800;
        }

        .total-content {
          flex: 1 1 0;
          min-width: 0;
          max-width: 100%;
        }

        .total-label {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.4px;
          margin: 0 0 8px;
          opacity: 0.85;
          overflow-wrap: anywhere;
        }

        .total-amount {
          display: block;
          max-width: 100%;
          font-size: clamp(20px, 3.2vw, 28px);
          line-height: 1.2;
          font-weight: 900;
          margin: 0 0 6px;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .total-description {
          font-size: 12px;
          line-height: 1.5;
          margin: 0;
          opacity: 0.85;
          overflow-wrap: anywhere;
        }

        .table-card {
          min-width: 0;
          background: #fff;
          border-radius: 14px;
          padding: 24px;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.04);
        }

        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .section-title {
          font-size: 18px;
          font-weight: 800;
          margin: 0 0 6px;
        }

        .table-subtitle {
          font-size: 12px;
          color: #9299a5;
          margin: 0;
        }

        .count-badge {
          background: #fff0f2;
          color: #c92345;
          padding: 8px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .funding-table {
          width: 100%;
          min-width: 750px;
          border-collapse: collapse;
          text-align: left;
        }

        .funding-table th {
          padding: 14px 12px;
          background: #fafafa;
          color: #858c99;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
          border-bottom: 1px solid #eee;
        }

        .funding-table td {
          padding: 15px 12px;
          font-size: 12px;
          color: #596273;
          border-bottom: 1px solid #f0f1f3;
          white-space: nowrap;
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #303744;
        }

        .user-avatar,
        .avatar-placeholder {
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          border-radius: 50%;
          object-fit: cover;
        }

        .avatar-placeholder {
          background: #fff0f2;
          color: #c92345;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .amount-cell {
          font-size: 13px !important;
          font-weight: 800;
          color: #15803d !important;
        }

        .paid-badge {
          background: #dcfce7;
          color: #15803d;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .empty-state {
          text-align: center;
          padding: 55px 15px;
          color: #858c99;
        }

        .empty-icon {
          width: 60px;
          height: 60px;
          margin: 0 auto 15px;
          background: #fff0f2;
          color: #c92345;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 30px;
          font-weight: 800;
        }

        .error-message,
        .success-message {
          padding: 13px 16px;
          border-radius: 9px;
          margin-bottom: 18px;
          font-size: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .error-message {
          background: #fee2e2;
          color: #b91c1c;
        }

        .success-message {
          background: #dcfce7;
          color: #15803d;
        }

        .error-message button,
        .success-message button {
          border: none;
          background: transparent;
          font-size: 18px;
          cursor: pointer;
          color: inherit;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(5px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          overflow-y: auto;
        }

        .funding-modal {
          width: 100%;
          max-width: 430px;
          box-sizing: border-box;
          background: #fff;
          border-radius: 18px;
          padding: 32px;
          position: relative;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
        }

        .modal-close {
          position: absolute;
          right: 16px;
          top: 12px;
          border: none;
          background: transparent;
          font-size: 27px;
          color: #9299a5;
          cursor: pointer;
        }

        .modal-icon {
          width: 55px;
          height: 55px;
          background: #fff0f2;
          color: #c92345;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 30px;
          font-weight: 900;
          margin-bottom: 17px;
        }

        .modal-title {
          font-size: 23px;
          font-weight: 900;
          margin: 0 0 7px;
        }

        .modal-subtitle {
          color: #858c99;
          font-size: 13px;
          margin: 0 0 25px;
        }

        .form-label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 9px;
          color: #303744;
        }

        .amount-input-wrapper {
          display: flex;
          align-items: center;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 0 14px;
          margin-bottom: 18px;
        }

        .currency-symbol {
          font-size: 19px;
          font-weight: 800;
          color: #c92345;
        }

        .amount-input-wrapper input {
          width: 100%;
          min-width: 0;
          padding: 14px 10px;
          border: none;
          outline: none;
          font-size: 17px;
          color: #252a34;
        }

        .payment-note {
          display: flex;
          gap: 9px;
          align-items: center;
          padding: 12px;
          background: #f7f8fa;
          border-radius: 9px;
          color: #596273;
          font-size: 11px;
          margin-bottom: 18px;
        }

        .pay-button {
          width: 100%;
          padding: 14px;
          background: #c92345;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
        }

        .pay-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .modal-error {
          color: #dc2626;
          font-size: 12px;
          margin: -8px 0 12px;
        }

        .secure-text {
          text-align: center;
          font-size: 10px;
          color: #9ca3af;
          margin: 15px 0 0;
        }

        @media (max-width: 900px) {
          .funding-container {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
            padding: 22px 18px 40px;
          }

          .funding-sidebar {
            position: static;
            width: 100%;
            box-sizing: border-box;
          }

          .funding-main {
            width: 100%;
            min-width: 0;
          }

          .total-card {
            gap: 14px;
            padding: 20px;
          }

          .total-icon {
            width: 54px;
            height: 54px;
            flex-basis: 54px;
            font-size: 29px;
          }

          .total-label {
            letter-spacing: 0.8px;
          }

          .total-amount {
            font-size: clamp(20px, 4vw, 27px);
          }
        }

        @media (max-width: 640px) {
          .funding-container {
            padding: 20px 14px 40px;
          }

          .funding-header {
            align-items: flex-start;
          }

          .page-heading {
            font-size: 25px;
          }

          .total-card {
            align-items: flex-start;
            padding: 18px;
            gap: 12px;
          }

          .total-icon {
            width: 46px;
            height: 46px;
            flex-basis: 46px;
            font-size: 25px;
            border-radius: 12px;
          }

          .total-amount {
            font-size: clamp(18px, 5.5vw, 24px);
          }

          .table-card {
            padding: 18px;
          }

          .funding-modal {
            padding: 26px 20px;
          }
        }

        @media (max-width: 380px) {
          .total-card {
            padding: 14px;
            gap: 9px;
          }

          .total-icon {
            width: 40px;
            height: 40px;
            flex-basis: 40px;
            font-size: 22px;
          }

          .total-amount {
            font-size: 17px;
          }

          .total-label {
            font-size: 9px;
          }
        }
      `}</style>
    </div>
  );
}
