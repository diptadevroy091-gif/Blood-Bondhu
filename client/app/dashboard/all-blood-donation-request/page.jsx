
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Completed" },
  { value: "canceled", label: "Canceled" },
];

export default function AllDonationRequests() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [statusChanges, setStatusChanges] = useState({});
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const isAdmin = user?.role === "admin";
  const isVolunteer = user?.role === "volunteer";

  useEffect(() => {
    const token = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (!token || !savedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (!["admin", "volunteer"].includes(parsedUser.role)) {
        router.replace("/dashboard");
        return;
      }

      setUser(parsedUser);
      fetchRequests(token);
    } catch {
      localStorage.removeItem("bloodbondhu-user");
      router.replace("/");
    }
  }, [router]);

  const fetchRequests = async (token) => {
    try {
      setLoading(true);
      setError("");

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
        throw new Error(data.message || "Failed to load donation requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleStatusChange = (id, value) => {
    setStatusChanges((previous) => ({
      ...previous,
      [id]: value,
    }));
  };

  const updateStatus = async (request) => {
    const newStatus = statusChanges[request._id];

    if (!newStatus || newStatus === request.status) {
      showToast("Please select a different status.", "error");
      return;
    }

    try {
      setUpdatingId(request._id);

      const token = localStorage.getItem("bloodbondhu-token");

      const response = await fetch(
        `${API_URL}/donation-requests/${request._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status.");
      }

      setRequests((previous) =>
        previous.map((item) =>
          item._id === request._id
            ? { ...item, status: data.request?.status || newStatus }
            : item
        )
      );

      setStatusChanges((previous) => {
        const updated = { ...previous };
        delete updated[request._id];
        return updated;
      });

      const label =
        statusOptions.find((item) => item.value === newStatus)?.label ||
        newStatus;

      showToast(`Status updated to ${label} successfully!`);
    } catch (err) {
      showToast(err.message || "Failed to update status.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteRequest = async () => {
    if (!confirmDelete || !isAdmin) return;

    try {
      setDeletingId(confirmDelete._id);

      const token = localStorage.getItem("bloodbondhu-token");

      const response = await fetch(
        `${API_URL}/donation-requests/${confirmDelete._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete donation request.");
      }

      setRequests((previous) =>
        previous.filter((item) => item._id !== confirmDelete._id)
      );

      setConfirmDelete(null);
      showToast("Donation request deleted successfully!");
    } catch (err) {
      showToast(err.message || "Failed to delete request.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const keyword = search.toLowerCase();

      const matchesSearch = [
        request.recipientName,
        request.requesterName,
        request.requesterEmail,
        request.bloodGroup,
        request.recipientDistrict,
        request.recipientUpazila,
        request.hospitalName,
      ].some((value) =>
        String(value || "").toLowerCase().includes(keyword)
      );

      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / perPage)
  );

  const startIndex = (currentPage - 1) * perPage;

  const currentRequests = filteredRequests.slice(
    startIndex,
    startIndex + perPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, perPage]);

  const counts = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    inprogress: requests.filter((r) => r.status === "inprogress").length,
    done: requests.filter((r) => r.status === "done").length,
    canceled: requests.filter((r) => r.status === "canceled").length,
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyle = (status) => {
    const styles = {
      pending: { background: "#fff4dc", color: "#b7791f" },
      inprogress: { background: "#e8f2ff", color: "#2563eb" },
      done: { background: "#e5f8ed", color: "#16834a" },
      canceled: { background: "#ffe8e8", color: "#d12f45" },
    };

    return styles[status] || { background: "#f1f1f1", color: "#555" };
  };

  const statusLabel = (status) => {
    return (
      statusOptions.find((item) => item.value === status)?.label || status
    );
  };

  const sidebarItems = [
    { label: "Overview", href: "/dashboard", icon: "▦" },
    {
      label: "My Donation Requests",
      href: "/dashboard/my-donation-requests",
      icon: "♥",
    },
    {
      label: "Create Donation Request",
      href: "/dashboard/create-donation-request",
      icon: "+",
    },
    {
      label: "All Donation Requests",
      href: "/dashboard/all-blood-donation-request",
      icon: "☷",
    },
    { label: "My Profile", href: "/dashboard/profile", icon: "♙" },
    ...(isAdmin
      ? [{ label: "All Users", href: "/dashboard/all-users", icon: "♧" }]
      : []),
  ];

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner} />
        <p>Loading donation requests...</p>
        <style jsx>{`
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
    <>
      <Navbar />

      <main style={styles.page}>
        <div className="dashboard-layout">
          <aside style={styles.sidebar}>
            <div style={styles.profileBox}>
              <img
                src={user?.avatar || "/default-avatar.png"}
                alt="Profile"
                style={styles.avatar}
              />

              <div style={{ minWidth: 0 }}>
                <h3 style={styles.profileName}>
                  {user?.name || "Dashboard User"}
                </h3>
                <p style={styles.profileRole}>
                  {isAdmin ? "Administrator" : "Volunteer"}
                </p>
              </div>
            </div>

            <div style={styles.sidebarDivider} />
            <p style={styles.menuTitle}>DASHBOARD MENU</p>

            <nav style={styles.nav}>
              {sidebarItems.map((item) => (
                <Link
                  href={item.href}
                  key={item.href}
                  style={{
                    ...styles.navLink,
                    ...(item.href === "/dashboard/all-blood-donation-request"
                      ? styles.activeLink
                      : {}),
                  }}
                >
                  <span style={styles.navIcon}>{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>

            <div style={styles.sidebarBottom}>
              <p>BloodBondhu © 2026</p>
              <span>Saving lives together.</span>
            </div>
          </aside>

          <section style={styles.content}>
            <div style={styles.breadcrumb}>
              <div>
                <p style={styles.breadcrumbText}>
                  Dashboard / Donation Requests
                </p>
                <h1 style={styles.heading}>All Donation Requests</h1>
                <p style={styles.subtitle}>
                  {isAdmin
                    ? "Manage and monitor all blood donation requests."
                    : "View all requests and update their donation status."}
                </p>
              </div>

              <span style={styles.accountBadge}>
                ● {isAdmin ? "Admin Account" : "Volunteer Account"}
              </span>
            </div>

            <div className="stats-grid" style={styles.statsGrid}>
              {[
                ["Total Requests", counts.total, "#c92345"],
                ["Pending", counts.pending, "#d69b24"],
                ["In Progress", counts.inprogress, "#3679d9"],
                ["Completed", counts.done, "#21965c"],
                ["Canceled", counts.canceled, "#d94b58"],
              ].map(([label, value, color]) => (
                <div style={styles.statCard} key={label}>
                  <div
                    style={{ ...styles.statIndicator, background: color }}
                  />
                  <p style={styles.statLabel}>{label}</p>
                  <h2 style={styles.statValue}>{value}</h2>
                </div>
              ))}
            </div>

            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Donation Requests</h2>
                  <p style={styles.sectionSubtitle}>
                    All requests submitted by registered users.
                  </p>
                </div>

                <Link href="/dashboard" style={styles.backButton}>
                  ← Dashboard
                </Link>
              </div>

              <div className="filter-row" style={styles.filterRow}>
                <input
                  type="text"
                  placeholder="Search recipient, requester, location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={styles.searchInput}
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={styles.filterSelect}
                >
                  <option value="all">All Status</option>
                  {statusOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {error && <div style={styles.errorBox}>{error}</div>}

              <div className="table-wrapper">
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {[
                        "Recipient",
                        "Requester",
                        "Blood Group",
                        "Location",
                        "Hospital",
                        "Date & Time",
                        "Status",
                        "Update Status",
                        "Action",
                      ].map((heading) => (
                        <th style={styles.th} key={heading}>
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {currentRequests.map((request) => {
                      const selectedStatus =
                        statusChanges[request._id] ?? request.status;
                      const isChanged = selectedStatus !== request.status;

                      return (
                        <tr key={request._id}>
                          <td style={styles.td} data-label="Recipient">
                            <strong>{request.recipientName}</strong>
                          </td>

                          <td style={styles.td} data-label="Requester">
                            <strong>{request.requesterName}</strong>
                            <small style={styles.smallText}>
                              {request.requesterEmail}
                            </small>
                          </td>

                          <td style={styles.td} data-label="Blood Group">
                            <span style={styles.bloodBadge}>
                              {request.bloodGroup}
                            </span>
                          </td>

                          <td style={styles.td} data-label="Location">
                            {request.recipientUpazila},{" "}
                            {request.recipientDistrict}
                          </td>

                          <td style={styles.td} data-label="Hospital">
                            {request.hospitalName}
                          </td>

                          <td style={styles.td} data-label="Date & Time">
                            <strong>{formatDate(request.donationDate)}</strong>
                            <small style={styles.smallText}>
                              {request.donationTime}
                            </small>
                          </td>

                          <td style={styles.td} data-label="Status">
                            <span
                              style={{
                                ...styles.statusBadge,
                                ...statusStyle(request.status),
                              }}
                            >
                              {statusLabel(request.status)}
                            </span>
                          </td>

                          <td style={styles.td} data-label="Update Status">
                            <div style={styles.statusActions}>
                              <select
                                value={selectedStatus}
                                onChange={(e) =>
                                  handleStatusChange(
                                    request._id,
                                    e.target.value
                                  )
                                }
                                style={styles.statusSelect}
                                disabled={updatingId === request._id}
                              >
                                {statusOptions.map((item) => (
                                  <option key={item.value} value={item.value}>
                                    {item.label}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => updateStatus(request)}
                                disabled={
                                  !isChanged || updatingId === request._id
                                }
                                style={{
                                  ...styles.updateButton,
                                  opacity:
                                    !isChanged || updatingId === request._id
                                      ? 0.5
                                      : 1,
                                  cursor:
                                    !isChanged || updatingId === request._id
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              >
                                {updatingId === request._id
                                  ? "Saving..."
                                  : "Update"}
                              </button>
                            </div>
                          </td>

                          <td style={styles.td} data-label="Action">
                            <div style={styles.actionButtons}>
                              <Link
                                href={`/dashboard/all-blood-donation-request/${request._id}`}
                                style={styles.viewButton}
                              >
                                View
                              </Link>

                              {isAdmin && (
                                <>
                                  <Link
                                    href={`/dashboard/all-blood-donation-request/${request._id}/edit`}
                                    style={styles.editButton}
                                  >
                                    Edit
                                  </Link>

                                  <button
                                    type="button"
                                    onClick={() => setConfirmDelete(request)}
                                    style={styles.deleteButton}
                                    disabled={deletingId === request._id}
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {currentRequests.length === 0 && (
                      <tr>
                        <td colSpan="9" style={styles.emptyCell}>
                          No donation requests found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div style={styles.pagination}>
                <div style={styles.paginationInfo}>
                  Showing{" "}
                  {filteredRequests.length === 0 ? 0 : startIndex + 1}
                  {" - "}
                  {Math.min(startIndex + perPage, filteredRequests.length)} of{" "}
                  {filteredRequests.length}
                </div>

                <div style={styles.paginationControls}>
                  <select
                    value={perPage}
                    onChange={(e) => setPerPage(Number(e.target.value))}
                    style={styles.pageSelect}
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                  </select>

                  <button
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                    style={{
                      ...styles.pageButton,
                      opacity: currentPage === 1 ? 0.5 : 1,
                    }}
                  >
                    Previous
                  </button>

                  <span style={styles.pageNumber}>
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      )
                    }
                    disabled={currentPage === totalPages}
                    style={{
                      ...styles.pageButton,
                      opacity: currentPage === totalPages ? 0.5 : 1,
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />

      {confirmDelete && isAdmin && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalIcon}>!</div>
            <h2 style={styles.modalTitle}>Delete Donation Request?</h2>
            <p style={styles.modalText}>
              Are you sure you want to delete the request for{" "}
              <strong>{confirmDelete.recipientName}</strong>? This action
              cannot be undone.
            </p>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                style={styles.cancelModalButton}
                disabled={deletingId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteRequest}
                style={styles.confirmDeleteButton}
                disabled={deletingId !== null}
              >
                {deletingId ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          style={{
            ...styles.toast,
            background: toast.type === "success" ? "#16834a" : "#c92345",
          }}
        >
          <span>{toast.type === "success" ? "✓" : "!"}</span>
          {toast.message}
          <button
            type="button"
            onClick={() => setToast(null)}
            style={styles.toastClose}
          >
            ×
          </button>
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .dashboard-layout {
          max-width: 1500px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 245px minmax(0, 1fr);
          gap: 20px;
          align-items: start;
          width: 100%;
        }

        .table-wrapper {
          width: 100%;
          min-width: 0;
          overflow: visible;
        }

        .stats-grid {
          grid-template-columns: repeat(5, minmax(0, 1fr));
        }

        @media (max-width: 1150px) {
          .dashboard-layout {
            grid-template-columns: 210px minmax(0, 1fr);
            gap: 12px;
          }

          .stats-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .table-wrapper {
            overflow: visible;
          }
        }

        @media (max-width: 760px) {
          .dashboard-layout {
            grid-template-columns: minmax(0, 1fr);
          }

          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .table-wrapper {
            overflow: visible;
          }

          .table-wrapper table {
            display: block;
            width: 100%;
            min-width: 0;
          }

          .table-wrapper thead {
            display: none;
          }

          .table-wrapper tbody {
            display: grid;
            gap: 14px;
            width: 100%;
          }

          .table-wrapper tbody tr {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            width: 100%;
            min-width: 0;
            background: #fff;
            border: 1px solid #eceef2;
            border-radius: 11px;
            padding: 9px 12px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.035);
          }

          .table-wrapper tbody td {
            display: grid;
            grid-template-columns: minmax(95px, 34%) minmax(0, 1fr);
            align-items: center;
            gap: 9px;
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
            padding: 10px 2px;
            text-align: right;
            border-bottom: 1px solid #f0f0f0;
            font-size: 11px;
          }

          .table-wrapper tbody td::before {
            content: attr(data-label);
            color: #858b96;
            font-size: 10px;
            font-weight: 700;
            text-align: left;
          }

          .table-wrapper tbody td:last-child {
            border-bottom: none;
          }

          .table-wrapper tbody td strong,
          .table-wrapper tbody td small {
            overflow-wrap: anywhere;
          }

          .table-wrapper tbody td small {
            text-align: right;
          }

          .table-wrapper tbody td .statusActions,
          .table-wrapper tbody td .actionButtons {
            width: 100%;
            min-width: 0;
          }

          .table-wrapper tbody td[colspan] {
            display: block;
            text-align: center;
          }

          .table-wrapper tbody td[colspan]::before {
            display: none;
          }

          .filter-row {
            display: grid;
            grid-template-columns: minmax(0, 1fr);
          }

          .filter-row input,
          .filter-row select {
            width: 100%;
            box-sizing: border-box;
          }
        }

        @media (max-width: 380px) {
          .table-wrapper tbody td {
            grid-template-columns: minmax(82px, 32%) minmax(0, 1fr);
            gap: 6px;
            font-size: 10px;
          }

          .table-wrapper tbody td::before {
            font-size: 9px;
          }
        }
      `}</style>
    </>
  );
}

const styles = {
  page: {
    background: "#f7f8fa",
    minHeight: "85vh",
    padding: "25px 2%",
    color: "#252a34",
    width: "100%",
    boxSizing: "border-box",
  },
  sidebar: {
    background: "#fff",
    borderRadius: "14px",
    padding: "20px 14px",
    minHeight: "650px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 3px 18px rgba(0,0,0,0.04)",
  },
  profileBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "5px 4px 15px",
  },
  avatar: {
    width: "43px",
    height: "43px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #f2d5dc",
    flexShrink: 0,
  },
  profileName: {
    fontSize: "13px",
    fontWeight: "700",
    margin: 0,
    overflowWrap: "anywhere",
  },
  profileRole: {
    color: "#c92345",
    fontSize: "11px",
    margin: "4px 0 0",
  },
  sidebarDivider: {
    height: "1px",
    background: "#eee",
    margin: "5px 0 18px",
  },
  menuTitle: {
    fontSize: "10px",
    letterSpacing: "1px",
    color: "#999",
    fontWeight: "700",
    paddingLeft: "10px",
    marginBottom: "12px",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  navLink: {
    textDecoration: "none",
    color: "#626978",
    padding: "11px 9px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },
  activeLink: {
    background: "#fff0f3",
    color: "#c92345",
  },
  navIcon: {
    width: "19px",
    textAlign: "center",
    fontSize: "16px",
    flexShrink: 0,
  },
  sidebarBottom: {
    marginTop: "auto",
    borderTop: "1px solid #eee",
    paddingTop: "18px",
    color: "#999",
    fontSize: "11px",
    textAlign: "center",
  },
  content: {
    minWidth: 0,
    width: "100%",
  },
  breadcrumb: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "22px",
  },
  breadcrumbText: {
    fontSize: "11px",
    color: "#999",
    margin: "0 0 7px",
  },
  heading: {
    fontSize: "25px",
    fontWeight: "800",
    margin: 0,
  },
  subtitle: {
    fontSize: "12px",
    color: "#858b96",
    margin: "7px 0 0",
  },
  accountBadge: {
    background: "#e9f8ef",
    color: "#19864c",
    borderRadius: "30px",
    padding: "8px 11px",
    fontSize: "10px",
    fontWeight: "700",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    gap: "10px",
    marginBottom: "20px",
  },
  statCard: {
    background: "#fff",
    borderRadius: "10px",
    padding: "14px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.035)",
    minWidth: 0,
  },
  statIndicator: {
    height: "3px",
    width: "30px",
    borderRadius: "5px",
    marginBottom: "10px",
  },
  statLabel: {
    color: "#858b96",
    fontSize: "11px",
    margin: 0,
  },
  statValue: {
    fontSize: "22px",
    fontWeight: "800",
    margin: "6px 0 0",
  },
  tableCard: {
    background: "#fff",
    borderRadius: "12px",
    padding: "18px 14px",
    boxShadow: "0 3px 18px rgba(0,0,0,0.04)",
    minWidth: 0,
    width: "100%",
    boxSizing: "border-box",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "16px",
  },
  sectionTitle: {
    fontSize: "17px",
    fontWeight: "800",
    margin: 0,
  },
  sectionSubtitle: {
    color: "#999",
    fontSize: "11px",
    margin: "5px 0 0",
  },
  backButton: {
    textDecoration: "none",
    color: "#c92345",
    fontSize: "11px",
    fontWeight: "700",
    background: "#fff0f3",
    padding: "9px 12px",
    borderRadius: "7px",
  },
  filterRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "15px",
    width: "100%",
  },
  searchInput: {
    flex: "1 1 200px",
    minWidth: 0,
    padding: "10px 12px",
    border: "1px solid #e5e7eb",
    borderRadius: "7px",
    outline: "none",
    fontSize: "11px",
  },
  filterSelect: {
    padding: "10px",
    border: "1px solid #e5e7eb",
    borderRadius: "7px",
    background: "#fff",
    color: "#555",
    fontSize: "11px",
  },
  table: {
    width: "100%",
    minWidth: 0,
    tableLayout: "fixed",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    background: "#f8f9fb",
    color: "#858b96",
    fontSize: "10px",
    fontWeight: "700",
    padding: "11px 5px",
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    borderBottom: "1px solid #eee",
  },
  td: {
    padding: "12px 5px",
    fontSize: "10px",
    color: "#555d6b",
    borderBottom: "1px solid #f0f0f0",
    verticalAlign: "middle",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
    minWidth: 0,
  },
  smallText: {
    display: "block",
    fontSize: "9px",
    color: "#999",
    marginTop: "4px",
    overflowWrap: "anywhere",
  },
  bloodBadge: {
    display: "inline-block",
    background: "#fff0f3",
    color: "#c92345",
    padding: "5px 6px",
    borderRadius: "5px",
    fontWeight: "800",
    fontSize: "10px",
    whiteSpace: "nowrap",
  },
  statusBadge: {
    display: "inline-block",
    padding: "5px 6px",
    borderRadius: "20px",
    fontSize: "9px",
    fontWeight: "700",
    whiteSpace: "normal",
    textAlign: "center",
  },
  statusActions: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    minWidth: 0,
    width: "100%",
  },
  statusSelect: {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    padding: "7px 5px",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    background: "#fff",
    color: "#444",
    fontSize: "10px",
    outline: "none",
  },
  updateButton: {
    width: "100%",
    border: "none",
    background: "#c92345",
    color: "#fff",
    padding: "7px 8px",
    borderRadius: "6px",
    fontSize: "10px",
    fontWeight: "700",
  },
  actionButtons: {
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: "6px",
    minWidth: 0,
    width: "100%",
  },
  viewButton: {
    display: "inline-block",
    textAlign: "center",
    background: "#fff0f3",
    color: "#c92345",
    padding: "6px 8px",
    borderRadius: "5px",
    textDecoration: "none",
    fontWeight: "700",
    fontSize: "10px",
  },
  editButton: {
    display: "inline-block",
    textAlign: "center",
    background: "#e8f2ff",
    color: "#2563eb",
    padding: "6px 8px",
    borderRadius: "5px",
    textDecoration: "none",
    fontWeight: "700",
    fontSize: "10px",
  },
  deleteButton: {
    border: "none",
    background: "#ffe8e8",
    color: "#d12f45",
    padding: "6px 8px",
    borderRadius: "5px",
    fontWeight: "700",
    fontSize: "10px",
    cursor: "pointer",
  },
  emptyCell: {
    textAlign: "center",
    padding: "35px 10px",
    color: "#999",
    fontSize: "12px",
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    paddingTop: "17px",
  },
  paginationInfo: {
    fontSize: "10px",
    color: "#888",
  },
  paginationControls: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "7px",
  },
  pageSelect: {
    padding: "7px",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    fontSize: "10px",
    background: "#fff",
  },
  pageButton: {
    padding: "7px 9px",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    background: "#fff",
    color: "#555",
    fontSize: "10px",
    cursor: "pointer",
  },
  pageNumber: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#c92345",
  },
  errorBox: {
    background: "#fff0f0",
    color: "#c92345",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
    fontSize: "12px",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 10000,
    background: "rgba(20, 25, 35, 0.55)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "18px",
  },
  modal: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    borderRadius: "16px",
    padding: "28px 24px",
    textAlign: "center",
    boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
  },
  modalIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#ffe8e8",
    color: "#d12f45",
    display: "grid",
    placeItems: "center",
    margin: "0 auto 14px",
    fontSize: "25px",
    fontWeight: "800",
  },
  modalTitle: {
    fontSize: "19px",
    fontWeight: "800",
    color: "#252a34",
    margin: "0 0 10px",
  },
  modalText: {
    color: "#737b88",
    fontSize: "13px",
    lineHeight: 1.7,
    margin: "0 0 22px",
  },
  modalActions: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
  },
  cancelModalButton: {
    padding: "10px 18px",
    border: "1px solid #e1e5eb",
    borderRadius: "8px",
    background: "#fff",
    color: "#555",
    fontWeight: "700",
    cursor: "pointer",
  },
  confirmDeleteButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#c92345",
    color: "#fff",
    fontWeight: "700",
    cursor: "pointer",
  },
  toast: {
    position: "fixed",
    top: "22px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 11000,
    minWidth: "280px",
    maxWidth: "90%",
    padding: "13px 16px",
    borderRadius: "9px",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "13px",
    fontWeight: "600",
    boxShadow: "0 8px 25px rgba(0,0,0,0.18)",
  },
  toastClose: {
    marginLeft: "auto",
    border: "none",
    background: "transparent",
    color: "#fff",
    fontSize: "20px",
    cursor: "pointer",
  },
  loading: {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    color: "#777",
  },
  spinner: {
    width: "32px",
    height: "32px",
    border: "3px solid #f5d5dc",
    borderTop: "3px solid #c92345",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
};
