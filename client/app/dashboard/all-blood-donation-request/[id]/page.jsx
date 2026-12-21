
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function DonationRequestDetails() {
  const params = useParams();
  const router = useRouter();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const token = localStorage.getItem("bloodbondhu-token");
        const user = JSON.parse(
          localStorage.getItem("bloodbondhu-user") || "null"
        );

        if (!token || !user) {
          router.replace("/");
          return;
        }

        if (!["admin", "volunteer"].includes(user.role)) {
          router.replace("/dashboard");
          return;
        }

        setUserRole(user.role);

        const response = await fetch(
          `${API_URL}/admin/donation-requests`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load donation requests."
          );
        }

        const foundRequest = data.requests?.find(
          (item) => item._id === params.id
        );

        if (!foundRequest) {
          setError("Donation request not found.");
          return;
        }

        setRequest(foundRequest);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchRequest();
    }
  }, [params.id, router]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusStyle = (status) => {
    const statusStyles = {
      pending: { color: "#b7791f", background: "#fff7df" },
      inprogress: { color: "#2563eb", background: "#eff6ff" },
      done: { color: "#15803d", background: "#dcfce7" },
      canceled: { color: "#dc2626", background: "#fee2e2" },
    };

    return statusStyles[status] || statusStyles.pending;
  };

  const InfoItem = ({ label, value }) => (
    <div style={styles.infoItem}>
      <span style={styles.infoLabel}>{label}</span>
      <span style={styles.infoValue}>{value || "N/A"}</span>
    </div>
  );

  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.loader}></div>
        <p>Loading donation request...</p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div style={styles.center}>
        <div style={styles.errorCard}>
          <h2>Request Not Found</h2>
          <p>{error || "Unable to load donation request."}</p>
          <Link
            href="/dashboard/all-blood-donation-request"
            style={styles.backButton}
          >
            Back to All Requests
          </Link>
        </div>
      </div>
    );
  }

  const requester = request.requester || {};
  const donor = request.donor || {};

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.container}>
        <aside style={styles.sidebar}>
          <div style={styles.sidebarTitle}>
            {userRole === "admin" ? "ADMIN PANEL" : "VOLUNTEER PANEL"}
          </div>

          <Link href="/dashboard" style={styles.sideLink}>
            Overview
          </Link>

          {userRole === "admin" && (
            <Link href="/dashboard/all-users" style={styles.sideLink}>
              All Users
            </Link>
          )}

          <Link
            href="/dashboard/all-blood-donation-request"
            style={{ ...styles.sideLink, ...styles.activeLink }}
          >
            All Donation Requests
          </Link>

          <Link href="/dashboard/profile" style={styles.sideLink}>
            My Profile
          </Link>
        </aside>

        <main style={styles.main}>
          <div style={styles.topBar}>
            <div>
              <p style={styles.breadcrumb}>
                Dashboard / All Requests / Details
              </p>

              <h1 style={styles.heading}>Donation Request Details</h1>

              <p style={styles.subtitle}>
                Complete information about this blood donation request.
              </p>
            </div>

            <Link
              href="/dashboard/all-blood-donation-request"
              style={styles.backButton}
            >
              ← Back to Requests
            </Link>
          </div>

          <div style={styles.statusCard}>
            <div>
              <span style={styles.smallLabel}>REQUEST STATUS</span>

              <h2 style={styles.recipientTitle}>
                {request.recipientName}
              </h2>

              <p style={styles.requestId}>
                Request ID: {request._id}
              </p>
            </div>

            <span
              style={{
                ...styles.statusBadge,
                ...statusStyle(request.status),
              }}
            >
              {request.status === "done"
                ? "Completed"
                : request.status === "inprogress"
                ? "In Progress"
                : request.status}
            </span>
          </div>

          <section style={styles.card}>
            <h3 style={styles.sectionTitle}>Recipient Information</h3>

            <div style={styles.infoGrid}>
              <InfoItem label="Recipient Name" value={request.recipientName} />
              <InfoItem label="Blood Group" value={request.bloodGroup} />
              <InfoItem label="District" value={request.recipientDistrict} />
              <InfoItem label="Upazila" value={request.recipientUpazila} />
              <InfoItem label="Hospital" value={request.hospitalName} />
              <InfoItem label="Full Address" value={request.fullAddress} />
            </div>
          </section>

          <section style={styles.card}>
            <h3 style={styles.sectionTitle}>Donation Schedule</h3>

            <div style={styles.infoGrid}>
              <InfoItem
                label="Donation Date"
                value={formatDate(request.donationDate)}
              />

              <InfoItem
                label="Donation Time"
                value={request.donationTime}
              />

              <InfoItem
                label="Request Created"
                value={formatDateTime(request.createdAt)}
              />
            </div>
          </section>

          <section style={styles.card}>
            <h3 style={styles.sectionTitle}>Requester Information</h3>

            <div style={styles.personRow}>
              {requester.avatar && (
                <img
                  src={requester.avatar}
                  alt="Requester"
                  style={styles.avatar}
                />
              )}

              <div>
                <h4 style={styles.personName}>
                  {requester.name || request.requesterName || "N/A"}
                </h4>

                <p style={styles.personEmail}>
                  {requester.email || request.requesterEmail || "N/A"}
                </p>
              </div>
            </div>
          </section>

          <section style={styles.card}>
            <h3 style={styles.sectionTitle}>Donor Information</h3>

            {donor.name ? (
              <div style={styles.personRow}>
                {donor.avatar && (
                  <img
                    src={donor.avatar}
                    alt="Donor"
                    style={styles.avatar}
                  />
                )}

                <div>
                  <h4 style={styles.personName}>{donor.name}</h4>
                  <p style={styles.personEmail}>
                    {donor.email || "N/A"}
                  </p>
                </div>
              </div>
            ) : (
              <p style={styles.emptyText}>
                No donor assigned to this request.
              </p>
            )}
          </section>

          <section style={styles.card}>
            <h3 style={styles.sectionTitle}>Request Message</h3>

            <p style={styles.message}>
              {request.requestMessage || "No message provided."}
            </p>
          </section>

          <div style={styles.bottomActions}>
            <Link
              href="/dashboard/all-blood-donation-request"
              style={styles.backButton}
            >
              ← Back to All Requests
            </Link>
          </div>
        </main>
      </div>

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
  topBar: {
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
    fontSize: "27px",
    fontWeight: "800",
    margin: "0 0 7px",
  },
  subtitle: {
    fontSize: "14px",
    color: "#858c99",
    margin: 0,
  },
  backButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 17px",
    background: "#c92345",
    color: "#fff",
    borderRadius: "9px",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
  statusCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "14px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },
  smallLabel: {
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "1.2px",
    color: "#9ca3af",
  },
  recipientTitle: {
    fontSize: "23px",
    fontWeight: "800",
    margin: "8px 0 5px",
  },
  requestId: {
    fontSize: "11px",
    color: "#9ca3af",
    margin: 0,
    overflowWrap: "anywhere",
  },
  statusBadge: {
    padding: "8px 15px",
    borderRadius: "30px",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "capitalize",
  },
  card: {
    background: "#fff",
    padding: "24px",
    borderRadius: "14px",
    marginBottom: "18px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "800",
    margin: "0 0 20px",
    paddingBottom: "13px",
    borderBottom: "1px solid #f0f1f3",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "20px",
  },
  infoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    minWidth: 0,
  },
  infoLabel: {
    color: "#9299a5",
    fontSize: "12px",
    fontWeight: "600",
  },
  infoValue: {
    color: "#303744",
    fontSize: "14px",
    fontWeight: "700",
    overflowWrap: "anywhere",
  },
  personRow: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },
  avatar: {
    width: "46px",
    height: "46px",
    borderRadius: "50%",
    objectFit: "cover",
    flexShrink: 0,
  },
  personName: {
    margin: "0 0 5px",
    fontSize: "14px",
    fontWeight: "800",
  },
  personEmail: {
    margin: 0,
    color: "#8b929e",
    fontSize: "12px",
    overflowWrap: "anywhere",
  },
  emptyText: {
    color: "#9299a5",
    fontSize: "13px",
    margin: 0,
  },
  message: {
    margin: 0,
    color: "#596273",
    fontSize: "14px",
    lineHeight: 1.8,
    whiteSpace: "pre-wrap",
  },
  bottomActions: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "10px",
  },
  center: {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    padding: "20px",
    textAlign: "center",
    color: "#596273",
  },
  loader: {
    width: "35px",
    height: "35px",
    border: "4px solid #f3d5dc",
    borderTop: "4px solid #c92345",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  errorCard: {
    background: "#fff",
    padding: "35px",
    borderRadius: "14px",
    maxWidth: "450px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.05)",
  },
};
