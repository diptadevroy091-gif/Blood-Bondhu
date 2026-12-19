
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

function FundingSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState(
    "Please wait while we verify your payment."
  );
  const [funding, setFunding] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const verifyPayment = async () => {
      try {
        const token = localStorage.getItem("bloodbondhu-token");
        const sessionId = searchParams.get("session_id");

        if (!token) {
          router.replace("/");
          return;
        }

        if (!sessionId) {
          setStatus("error");
          setMessage("Payment session ID is missing.");
          return;
        }

        const response = await fetch(
          `${API_URL}/fundings/verify-payment`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ sessionId }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Payment verification failed."
          );
        }

        if (cancelled) return;

        setFunding(data.funding || null);
        setStatus("success");
        setMessage(
          data.message || "Your funding payment was successful."
        );
      } catch (error) {
        if (cancelled) return;

        setStatus("error");
        setMessage(
          error.message || "Unable to verify payment."
        );
      }
    };

    verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {status === "verifying" && (
          <>
            <div style={styles.loader}></div>
            <h1 style={styles.heading}>Verifying Payment</h1>
            <p style={styles.description}>{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div style={styles.successIcon}>✓</div>

            <h1 style={styles.heading}>Payment Successful!</h1>

            <p style={styles.description}>
              Thank you for supporting BloodBondhu.
              Your contribution has been recorded successfully.
            </p>

            {funding && (
              <div style={styles.details}>
                <div style={styles.detailRow}>
                  <span>Funding Amount</span>
                  <strong>{formatAmount(funding.amount)}</strong>
                </div>

                <div style={styles.detailRow}>
                  <span>Payment Status</span>
                  <strong style={{ color: "#15803d" }}>
                    Paid
                  </strong>
                </div>

                <div style={styles.detailRow}>
                  <span>Payment Reference</span>
                  <strong style={styles.reference}>
                    {funding.paymentIntentId}
                  </strong>
                </div>
              </div>
            )}

            <Link href="/dashboard/funding" style={styles.button}>
              View Funding History
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div style={styles.errorIcon}>!</div>

            <h1 style={styles.heading}>
              Payment Verification Failed
            </h1>

            <p style={styles.description}>{message}</p>

            <Link href="/dashboard/funding" style={styles.button}>
              Back to Funding
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function FundingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div style={styles.page}>
          <div style={styles.card}>
            <div style={styles.loader}></div>
            <h1 style={styles.heading}>Loading Payment Details</h1>
            <p style={styles.description}>Please wait...</p>
          </div>
        </div>
      }
    >
      <FundingSuccessContent />
    </Suspense>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fa",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "520px",
    background: "#fff",
    borderRadius: "18px",
    padding: "40px 30px",
    textAlign: "center",
    boxShadow: "0 8px 35px rgba(0,0,0,0.07)",
  },
  loader: {
    width: "48px",
    height: "48px",
    border: "5px solid #f3d5dc",
    borderTop: "5px solid #c92345",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    margin: "0 auto 25px",
  },
  successIcon: {
    width: "75px",
    height: "75px",
    borderRadius: "50%",
    background: "#dcfce7",
    color: "#15803d",
    fontSize: "45px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 22px",
  },
  errorIcon: {
    width: "75px",
    height: "75px",
    borderRadius: "50%",
    background: "#fee2e2",
    color: "#dc2626",
    fontSize: "42px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 22px",
  },
  heading: {
    fontSize: "25px",
    fontWeight: "800",
    color: "#252a34",
    margin: "0 0 12px",
  },
  description: {
    fontSize: "14px",
    lineHeight: 1.7,
    color: "#858c99",
    margin: "0 0 25px",
  },
  details: {
    background: "#f7f8fa",
    borderRadius: "12px",
    padding: "18px",
    marginBottom: "25px",
    textAlign: "left",
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "12px",
    color: "#596273",
  },
  reference: {
    maxWidth: "180px",
    overflowWrap: "anywhere",
    textAlign: "right",
  },
  button: {
    display: "inline-flex",
    justifyContent: "center",
    width: "100%",
    padding: "14px",
    background: "#c92345",
    color: "#fff",
    borderRadius: "10px",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "800",
  },
};
