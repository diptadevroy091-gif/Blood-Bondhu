
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const styles = {
  page: { minHeight: "100vh", background: "#f7f8fa", color: "#252a34" },
  container: { maxWidth: "1600px", margin: "0 auto", padding: "24px 12px 45px" },
  sidebar: { background: "#fff", border: "1px solid #edf0f3", borderRadius: "14px", padding: "18px 12px", position: "sticky", top: "15px" },
  sidebarTitle: { fontSize: "18px", fontWeight: "800", padding: "4px 10px 17px" },
  menuLink: { display: "flex", alignItems: "center", gap: "9px", padding: "11px 9px", borderRadius: "8px", color: "#555e6d", textDecoration: "none", fontSize: "12px", fontWeight: "600", marginBottom: "5px" },
  activeLink: { background: "#fff0f2", color: "#c92345" },
  content: { minWidth: 0 },
  heading: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "18px" },
  title: { fontSize: "25px", fontWeight: "800", margin: 0 },
  subtitle: { color: "#7b8492", fontSize: "12px", marginTop: "6px" },
  badge: { background: "#eaf8ef", color: "#16834a", padding: "8px 11px", borderRadius: "30px", fontSize: "10px", fontWeight: "700" },
  stats: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "10px", marginBottom: "17px" },
  statCard: { background: "#fff", padding: "15px", border: "1px solid #edf0f3", borderRadius: "11px" },
  statLabel: { fontSize: "11px", color: "#818997", fontWeight: "600" },
  statNumber: { fontSize: "23px", fontWeight: "800", marginTop: "7px" },
  panel: { background: "#fff", border: "1px solid #edf0f3", borderRadius: "13px", padding: "16px 12px", marginBottom: "18px", minWidth: 0 },
  filters: { display: "grid", gridTemplateColumns: "minmax(150px, 1fr) 150px 150px", gap: "9px" },
  input: { width: "100%", minWidth: 0, padding: "10px 9px", border: "1px solid #e1e5eb", borderRadius: "7px", outline: "none", background: "#fff", color: "#333", fontSize: "11px" },
  tableWrap: { width: "100%", overflowX: "hidden" },
  table: { width: "100%", borderCollapse: "collapse", tableLayout: "fixed" },
  th: { textAlign: "left", padding: "10px 4px", background: "#fafbfc", color: "#818997", fontSize: "9px", fontWeight: "800", whiteSpace: "normal", overflowWrap: "anywhere", borderBottom: "1px solid #edf0f3" },
  td: { padding: "10px 4px", borderBottom: "1px solid #f0f1f4", fontSize: "10px", color: "#515967", verticalAlign: "middle", overflowWrap: "anywhere", wordBreak: "break-word" },
  avatar: { width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover", background: "#fff0f2", flexShrink: 0 },
  actionButton: { border: "none", borderRadius: "5px", padding: "7px 5px", fontSize: "9px", fontWeight: "700", cursor: "pointer", whiteSpace: "nowrap" },
};

const menuItems = [
  { label: "Overview", href: "/dashboard", icon: "▦" },
  { label: "My Donation Requests", href: "/dashboard/my-donation-requests", icon: "♥" },
  { label: "Create Donation Request", href: "/dashboard/create-donation-request", icon: "＋" },
  { label: "All Donation Requests", href: "/dashboard/all-blood-donation-request", icon: "☷" },
  { label: "My Profile", href: "/dashboard/profile", icon: "◉" },
  { label: "All Users", href: "/dashboard/all-users", icon: "♙" },
];

export default function AllUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(5);

  useEffect(() => {
    if (!message && !error) return;

    const timer = setTimeout(() => {
      setMessage("");
      setError("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message, error]);

  const showSuccess = (text) => {
    setError("");
    setMessage(text);
  };

  const showError = (text) => {
    setMessage("");
    setError(text);
  };

  const fetchUsers = useCallback(async (authToken) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load users.");
      }

      setUsers(data.users || []);

      const roles = {};
      (data.users || []).forEach((user) => {
        roles[user._id] = user.role;
      });

      setSelectedRoles(roles);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (!savedToken || !savedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      setCurrentUser(parsedUser);
      setToken(savedToken);
      fetchUsers(savedToken);
    } catch {
      router.replace("/");
    }
  }, [router, fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        user.name?.toLowerCase().includes(searchText) ||
        user.email?.toLowerCase().includes(searchText) ||
        user.district?.toLowerCase().includes(searchText) ||
        user.upazila?.toLowerCase().includes(searchText);

      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter, usersPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const startIndex = (currentPage - 1) * usersPerPage;
  const currentUsers = filteredUsers.slice(startIndex, startIndex + usersPerPage);

  const stats = useMemo(() => ({
    total: users.length,
    donors: users.filter((u) => u.role === "donor").length,
    volunteers: users.filter((u) => u.role === "volunteer").length,
    admins: users.filter((u) => u.role === "admin").length,
  }), [users]);

  const updateRole = async (userId) => {
    const newRole = selectedRoles[userId];
    const targetUser = users.find((u) => u._id === userId);

    if (!targetUser || !newRole || targetUser.role === newRole) return;

    if (currentUser?._id === userId || targetUser.role === "admin") {
      showError("Admin account role cannot be changed.");
      return;
    }

    try {
      setUpdatingId(userId);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update role.");
      }

      setUsers((previous) =>
        previous.map((user) =>
          user._id === userId ? { ...user, role: data.user.role } : user
        )
      );

      setSelectedRoles((previous) => ({
        ...previous,
        [userId]: data.user.role,
      }));

      showSuccess("User role updated successfully!");
    } catch (err) {
      showError(err.message);

      setSelectedRoles((previous) => ({
        ...previous,
        [userId]: targetUser.role,
      }));
    } finally {
      setUpdatingId(null);
    }
  };

  const updateStatus = async (user) => {
    if (currentUser?._id === user._id || user.role === "admin") {
      showError("Admin account status cannot be changed.");
      return;
    }

    const newStatus = user.status === "blocked" ? "active" : "blocked";

    try {
      setUpdatingId(user._id);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/admin/users/${user._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update account status.");
      }

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id ? { ...item, status: data.user.status } : item
        )
      );

      showSuccess(
        newStatus === "blocked"
          ? "This user blocked successfully!"
          : "This user unblocked successfully!"
      );
    } catch (err) {
      showError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const roleColor = (role) => {
    if (role === "admin") return { background: "#f0eaff", color: "#7444c5" };
    if (role === "volunteer") return { background: "#e8f4ff", color: "#2874b8" };
    return { background: "#e9f8ee", color: "#23804a" };
  };

  if (!currentUser && loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Navbar />

      {(message || error) && (
        <div
          className={`toast-message ${error ? "toast-error" : "toast-success"}`}
          role="status"
          aria-live="polite"
        >
          <span className="toast-icon">{error ? "⚠" : "✓"}</span>
          <span className="toast-text">{error || message}</span>
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
            }}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <div style={styles.container}>
        <div style={styles.heading}>
          <div>
            <h1 style={styles.title}>All Users</h1>
            <p style={styles.subtitle}>Manage users, roles and account status.</p>
          </div>
          <span style={styles.badge}>● Active Admin Account</span>
        </div>

        <div className="admin-layout">
          <aside style={styles.sidebar}>
            <div style={styles.sidebarTitle}>My Dashboard</div>

            <div className="admin-profile">
              <img
                src={currentUser?.avatar || "/default-avatar.png"}
                alt="Admin"
                style={styles.avatar}
              />

              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: "700", fontSize: "12px" }}>
                  {currentUser?.name || "Admin"}
                </div>
                <div style={{ color: "#888", fontSize: "10px", marginTop: 3 }}>
                  Administrator
                </div>
              </div>
            </div>

            <div style={{ marginTop: "15px" }}>
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    ...styles.menuLink,
                    ...(item.href === "/dashboard/all-users" ? styles.activeLink : {}),
                  }}
                >
                  <span style={{ fontSize: "16px", width: "19px" }}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            <div style={{ borderTop: "1px solid #edf0f3", marginTop: "18px", padding: "15px 10px 4px", color: "#9aa1ab", fontSize: "10px" }}>
              BloodBondhu © 2026
            </div>
          </aside>

          <main style={styles.content}>
            <div style={styles.stats} className="user-stats">
              {[
                { label: "Total Users", value: stats.total, color: "#252a34" },
                { label: "Donors", value: stats.donors, color: "#25834e" },
                { label: "Volunteers", value: stats.volunteers, color: "#2874b8" },
                { label: "Admins", value: stats.admins, color: "#7444c5" },
              ].map((stat) => (
                <div key={stat.label} style={styles.statCard}>
                  <div style={styles.statLabel}>{stat.label}</div>
                  <div style={{ ...styles.statNumber, color: stat.color }}>{stat.value}</div>
                </div>
              ))}
            </div>

            <section style={styles.panel}>
              <div className="filter-heading">
                <h2 style={{ fontSize: "16px", fontWeight: "800", margin: 0 }}>
                  User Management
                </h2>

                <span style={{ color: "#858d99", fontSize: "11px" }}>
                  Showing {filteredUsers.length} of {users.length} users
                </span>
              </div>

              <div style={styles.filters} className="user-filters">
                <input
                  type="text"
                  placeholder="Search name, email, district..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={styles.input}
                />

                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={styles.input}>
                  <option value="all">All Roles</option>
                  <option value="donor">Donor</option>
                  <option value="volunteer">Volunteer</option>
                  <option value="admin">Admin</option>
                </select>

                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={styles.input}>
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
            </section>

            <section style={styles.panel}>
              {loading ? (
                <div style={{ textAlign: "center", padding: "45px 10px" }}>Loading users...</div>
              ) : error && users.length === 0 ? (
                <div style={{ textAlign: "center", padding: "35px 10px" }}>
                  {error}
                  <button
                    onClick={() => fetchUsers(token)}
                    style={{ ...styles.actionButton, background: "#c92345", color: "#fff", marginLeft: 10 }}
                  >
                    Retry
                  </button>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 10px" }}>No users found.</div>
              ) : (
                <>
                  <div style={styles.tableWrap}>
                    <table style={styles.table}>
                      <colgroup>
                        <col style={{ width: "22%" }} />
                        <col style={{ width: "8%" }} />
                        <col style={{ width: "12%" }} />
                        <col style={{ width: "8%" }} />
                        <col style={{ width: "8%" }} />
                        <col style={{ width: "9%" }} />
                        <col style={{ width: "21%" }} />
                        <col style={{ width: "12%" }} />
                      </colgroup>

                      <thead>
                        <tr>
                          <th style={styles.th}>USER</th>
                          <th style={styles.th}>BLOOD GROUP</th>
                          <th style={styles.th}>LOCATION</th>
                          <th style={styles.th}>ROLE</th>
                          <th style={styles.th}>STATUS</th>
                          <th style={styles.th}>JOINED</th>
                          <th style={styles.th}>ROLE ACTION</th>
                          <th style={styles.th}>ACCOUNT ACTION</th>
                        </tr>
                      </thead>

                      <tbody>
                        {currentUsers.map((user) => {
                          const isSelf = currentUser?._id === user._id;
                          const isAdminAccount = user.role === "admin";
                          const isProtectedAccount = isSelf || isAdminAccount;
                          const isUpdating = updatingId === user._id;

                          return (
                            <tr key={user._id}>
                              <td style={styles.td}>
                                <div className="user-cell">
                                  <img
                                    src={user.avatar || "/default-avatar.png"}
                                    alt={user.name}
                                    style={styles.avatar}
                                    onError={(e) => {
                                      e.currentTarget.src = "/default-avatar.png";
                                    }}
                                  />

                                  <div style={{ minWidth: 0 }}>
                                    <div className="user-name">
                                      {user.name}
                                      {isSelf && <span className="you-label">(You)</span>}
                                    </div>
                                    <div className="user-email">{user.email}</div>
                                  </div>
                                </div>
                              </td>

                              <td style={styles.td}>
                                <strong>{user.bloodGroup || "N/A"}</strong>
                              </td>

                              <td style={styles.td}>
                                {user.district || "N/A"}
                                <div className="location-sub">{user.upazila || ""}</div>
                              </td>

                              <td style={styles.td}>
                                <span className="role-badge" style={roleColor(user.role)}>
                                  {user.role}
                                </span>
                              </td>

                              <td style={styles.td}>
                                <span
                                  className="status-badge"
                                  style={{
                                    color: user.status === "blocked" ? "#c92345" : "#23804a",
                                    background: user.status === "blocked" ? "#fff0f2" : "#e9f8ee",
                                  }}
                                >
                                  {user.status || "active"}
                                </span>
                              </td>

                              <td style={styles.td}>{formatDate(user.createdAt)}</td>

                              <td style={styles.td}>
                                <div className="role-actions">
                                  <select
                                    value={selectedRoles[user._id] || user.role}
                                    disabled={isProtectedAccount || isUpdating}
                                    onChange={(e) =>
                                      setSelectedRoles((previous) => ({
                                        ...previous,
                                        [user._id]: e.target.value,
                                      }))
                                    }
                                    className="role-select"
                                  >
                                    <option value="donor">Donor</option>
                                    <option value="volunteer">Volunteer</option>
                                    <option value="admin">Admin</option>
                                  </select>

                                  <button
                                    disabled={
                                      isProtectedAccount ||
                                      isUpdating ||
                                      selectedRoles[user._id] === user.role
                                    }
                                    onClick={() => updateRole(user._id)}
                                    className="save-button"
                                  >
                                    {isUpdating ? "..." : "Save"}
                                  </button>
                                </div>
                              </td>

                              <td style={styles.td}>
                                <button
                                  disabled={isProtectedAccount || isUpdating}
                                  onClick={() => updateStatus(user)}
                                  style={{
                                    ...styles.actionButton,
                                    background: user.status === "blocked" ? "#e9f8ee" : "#fff0f2",
                                    color: user.status === "blocked" ? "#23804a" : "#c92345",
                                    opacity: isProtectedAccount || isUpdating ? 0.5 : 1,
                                    cursor: isProtectedAccount || isUpdating ? "not-allowed" : "pointer",
                                  }}
                                >
                                  {isUpdating
                                    ? "Wait..."
                                    : user.status === "blocked"
                                    ? "Unblock"
                                    : "Block"}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="pagination">
                    <div className="pagination-info">
                      Showing <strong>{filteredUsers.length === 0 ? 0 : startIndex + 1}</strong>
                      {" - "}
                      <strong>{Math.min(startIndex + usersPerPage, filteredUsers.length)}</strong>
                      {" of "}
                      <strong>{filteredUsers.length}</strong> users
                    </div>

                    <div className="pagination-controls">
                      <label htmlFor="usersPerPage">Show:</label>

                      <select
                        id="usersPerPage"
                        value={usersPerPage}
                        onChange={(e) => setUsersPerPage(Number(e.target.value))}
                        className="page-size"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                      </select>

                      <button
                        className="page-button"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      >
                        Previous
                      </button>

                      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                        <button
                          key={page}
                          className={`page-button ${currentPage === page ? "active-page" : ""}`}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      ))}

                      <button
                        className="page-button"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </main>
        </div>
      </div>

      <Footer />

      <style jsx>{`
        .admin-layout {
          display: grid;
          grid-template-columns: 240px minmax(0, 1fr);
          gap: 16px;
          align-items: start;
        }

        .admin-profile {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          border-radius: 9px;
          background: #fafbfc;
          overflow: hidden;
        }

        .user-cell { display: flex; align-items: center; gap: 6px; min-width: 0; }
        .user-name { font-weight: 700; color: #303744; font-size: 10px; overflow-wrap: anywhere; }
        .you-label { color: #c92345; margin-left: 3px; font-size: 9px; }
        .user-email { color: #8b929e; font-size: 9px; margin-top: 4px; overflow-wrap: anywhere; word-break: break-word; }
        .location-sub { color: #969da7; font-size: 9px; margin-top: 3px; overflow-wrap: anywhere; }
        .role-badge, .status-badge { display: inline-block; padding: 5px; border-radius: 20px; font-size: 9px; font-weight: 700; overflow-wrap: anywhere; }
        .role-actions { display: flex; align-items: center; gap: 4px; min-width: 0; }
        .role-select { width: 100%; min-width: 0; padding: 7px 2px; border: 1px solid #e1e5eb; border-radius: 5px; font-size: 9px; background: #fff; color: #333; }
        .role-select:disabled { background: #f1f2f4; color: #999; cursor: not-allowed; opacity: 0.7; }
        .save-button { border: none; border-radius: 5px; padding: 7px 5px; font-size: 9px; font-weight: 700; background: #eaf3ff; color: #2874b8; cursor: pointer; flex-shrink: 0; }
        .save-button:disabled { background: #e5e7eb; color: #9299a3; cursor: not-allowed; opacity: 0.7; }
        .filter-heading { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }

        /* Compact toast notification */
        .toast-message {
          position: fixed;
          top: 18px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 99999;
          width: max-content;
          max-width: calc(100vw - 32px);
          min-width: 0;
          box-sizing: border-box;
          padding: 10px 14px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.4;
          box-shadow: 0 5px 20px rgba(0,0,0,.13);
          animation: toastIn .25s ease;
        }

        .toast-success {
          background: #e9f8ee;
          color: #23804a;
          border: 1px solid #bce8ca;
        }

        .toast-error {
          background: #fff0f2;
          color: #c92345;
          border: 1px solid #f3c4ce;
        }

        .toast-icon {
          font-size: 15px;
          flex: 0 0 auto;
        }

        .toast-text {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .toast-message button {
          margin-left: 3px;
          padding: 0 2px;
          background: transparent;
          border: none;
          font-size: 19px;
          cursor: pointer;
          color: inherit;
          line-height: 1;
          flex: 0 0 auto;
        }

        @keyframes toastIn {
          from { opacity: 0; transform: translate(-50%, -8px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }

        .pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 17px;
          margin-top: 14px;
          border-top: 1px solid #edf0f3;
        }

        .pagination-info { color: #858d99; font-size: 11px; }
        .pagination-info strong { color: #343b48; }
        .pagination-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 11px; color: #747d8b; }
        .page-size { padding: 7px 8px; border: 1px solid #e1e5eb; border-radius: 6px; background: #fff; color: #333; outline: none; font-size: 11px; }
        .page-button { min-width: 30px; height: 31px; padding: 0 7px; border: 1px solid #e1e5eb; border-radius: 6px; background: #fff; color: #555e6d; font-size: 10px; font-weight: 600; cursor: pointer; }
        .page-button:disabled { opacity: .4; cursor: not-allowed; }
        .page-button.active-page { background: #c92345; color: #fff; border-color: #c92345; }

        @media (max-width: 1050px) {
          .admin-layout { grid-template-columns: 200px minmax(0, 1fr); gap: 10px; }
          .user-stats { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }

        @media (max-width: 760px) {
          .admin-layout { grid-template-columns: 1fr; }
          .admin-layout aside { position: static !important; }
          .user-filters { grid-template-columns: 1fr 1fr !important; }
          .user-filters input { grid-column: 1 / -1; }
          .tableWrap { overflow-x: auto; }
        }

        @media (max-width: 600px) {
          .user-filters { grid-template-columns: 1fr !important; }
          .user-filters input { grid-column: auto; }
          .user-stats { gap: 8px !important; }
          .user-stats > div { padding: 12px !important; }
          .pagination { align-items: flex-start; }

          .toast-message {
            top: 12px;
            width: max-content;
            max-width: calc(100vw - 28px);
            padding: 9px 11px;
            gap: 7px;
            font-size: 11px;
            border-radius: 8px;
          }

          .toast-icon { font-size: 13px; }
          .toast-message button { font-size: 17px; }
        }
      `}</style>
    </div>
  );
}
