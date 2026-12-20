
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function Dashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (!token || !savedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);

      if (["admin", "volunteer"].includes(parsedUser.role)) {
        fetchAdminOverview(token);
      } else {
        fetchRequests(token);
      }
    } catch {
      router.replace("/");
    }
  }, [router]);

  const fetchRequests = async (token) => {
    try {
      const response = await fetch(
        `${API_URL}/donation-requests/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminOverview = async (token) => {
    try {
      const response = await fetch(`${API_URL}/admin/overview`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load dashboard overview.");
      }

      setAdminData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="loading-screen">
        <div className="loader" />
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  const role = user.role || "donor";
  const isAdmin = role === "admin";
  const isVolunteer = role === "volunteer";
  const isOverviewRole = isAdmin || isVolunteer;

  const overview = adminData?.overview || {};

  const menuItems = [
    { label: "Overview", href: "/dashboard", icon: "▦" },
    {
      label: "My Donation Requests",
      href: "/dashboard/my-donation-requests",
      icon: "♡",
    },
    {
      label: "Funding",
      href: "/dashboard/funding",
      icon: "৳",
    },
    {
      label: "Create Donation Request",
      href: "/dashboard/create-donation-request",
      icon: "＋",
    },
  ];

  if (isOverviewRole) {
    menuItems.splice(3, 0, {
      label: "All Donation Requests",
      href: "/dashboard/all-blood-donation-request",
      icon: "♥",
    });
  }

  menuItems.push({
    label: "My Profile",
    href: "/dashboard/profile",
    icon: "♙",
  });

  if (isAdmin) {
    menuItems.push({
      label: "All Users",
      href: "/dashboard/all-users",
      icon: "♧",
    });
  }

  const pending = isOverviewRole
    ? overview.pendingRequests || 0
    : requests.filter((item) => item.status === "pending").length;

  const inProgress = isOverviewRole
    ? overview.inProgressRequests || 0
    : requests.filter((item) => item.status === "inprogress").length;

  const completed = isOverviewRole
    ? overview.completedRequests || 0
    : requests.filter((item) => item.status === "done").length;

  const canceled = isOverviewRole
    ? overview.canceledRequests || 0
    : requests.filter((item) => item.status === "canceled").length;

  const totalRequests = isOverviewRole
    ? overview.totalRequests || 0
    : requests.length;

  const recentRequests = isOverviewRole
    ? adminData?.recentRequests || []
    : [...requests]
        .sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);

  const firstName = user.name?.trim().split(/\s+/)[0] || "Donor";

  const adminStats = [
    {
      icon: "♧",
      number: overview.totalUsers ?? 0,
      label: "Total Users",
      color: "pink",
    },
    {
      icon: "♡",
      number: overview.totalDonors ?? 0,
      label: "Total Donors",
      color: "blue",
    },
    {
      icon: "♙",
      number: overview.totalVolunteers ?? 0,
      label: "Volunteers",
      color: "yellow",
    },
    {
      icon: "♛",
      number: overview.totalAdmins ?? 0,
      label: "Admins",
      color: "green",
    },
    {
      icon: "♥",
      number: totalRequests,
      label: "Total Requests",
      color: "pink",
    },
    {
      icon: "◷",
      number: pending,
      label: "Pending",
      color: "yellow",
    },
    {
      icon: "↗",
      number: inProgress,
      label: "In Progress",
      color: "blue",
    },
    {
      icon: "✓",
      number: completed,
      label: "Completed",
      color: "green",
    },
    {
      icon: "✕",
      number: canceled,
      label: "Canceled",
      color: "pink",
    },
    {
      icon: "৳",
      number: `৳${Number(overview.totalFunding ?? 0).toLocaleString("en-BD")}`,
      label: "Total Funding",
      color: "green",
    },
  ];

  const chartItems = [
    { label: "Pending", value: pending, color: "chart-yellow" },
    { label: "In Progress", value: inProgress, color: "chart-blue" },
    { label: "Completed", value: completed, color: "chart-green" },
    { label: "Canceled", value: canceled, color: "chart-pink" },
  ];

  const chartMaximum = Math.max(
    ...chartItems.map((item) => item.value),
    1
  );

  const donorChartItems = [
    {
      label: "Pending",
      value: pending,
      color: "chart-yellow",
    },
    {
      label: "In Progress",
      value: inProgress,
      color: "chart-blue",
    },
    {
      label: "Completed",
      value: completed,
      color: "chart-green",
    },
    {
      label: "Canceled",
      value: canceled,
      color: "chart-pink",
    },
  ];

  const donorChartMaximum = Math.max(
    ...donorChartItems.map((item) => item.value),
    1
  );

  return (
    <div className="dashboard-page">
      <Navbar user={user} />

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="sidebar-heading">
            <span className="sidebar-heading-icon">▦</span>
            <div>
              <strong>Dashboard</strong>
              <small>Manage your account</small>
            </div>
          </div>

          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-menu">
            {menuItems.map((item) => {
              const active = item.href === "/dashboard";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-link ${active ? "active" : ""}`}
                >
                  <span className="menu-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {active && <span className="active-dot" />}
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <Link href="/dashboard/profile" className="sidebar-user">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="sidebar-avatar"
                />
              ) : (
                <div className="sidebar-avatar avatar-placeholder">
                  {firstName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="sidebar-user-details">
                <strong>{user.name}</strong>
                <span>{role}</span>
              </div>
            </Link>

            <p className="sidebar-footer">BloodBondhu © 2026</p>
          </div>
        </aside>

        <main className="dashboard-main">
          <div className="dashboard-breadcrumb">
            <div>
              <span>Workspace</span>
              <span className="separator">/</span>
              <strong>Overview</strong>
            </div>

            <div className="active-account">
              <span className="online-dot" />
              Active Account
            </div>
          </div>

          <div className="dashboard-content">
            <section className="welcome-section">
              <div>
                <p className="eyebrow">
                  {isAdmin
                    ? "ADMIN CONTROL PANEL"
                    : isVolunteer
                      ? "VOLUNTEER CONTROL PANEL"
                      : "YOUR DASHBOARD"}
                </p>

                <h1>
                  Welcome back, {firstName}!
                  <span className="welcome-icon">✳</span>
                </h1>

                <p className="welcome-description">
                  {isOverviewRole
                    ? "Monitor users, donation requests and platform activity."
                    : "Here's an overview of your blood donation activity."}
                </p>
              </div>

              <Link
                href="/dashboard/create-donation-request"
                className="create-button"
              >
                ＋ Create Request
              </Link>
            </section>

            {loading ? (
              <div className="loading-box">
                <div className="loader" />
                <p>Loading Dashboard Statistics...</p>
              </div>
            ) : error ? (
              <div className="error-panel">{error}</div>
            ) : (
              <>
                <section
                  className={`stats-grid ${
                    isOverviewRole ? "admin-stats-grid" : ""
                  }`}
                >
                  {isOverviewRole ? (
                    adminStats.map((stat) => (
                      <StatCard key={stat.label} {...stat} />
                    ))
                  ) : (
                    <>
                      <StatCard
                        icon="♡"
                        number={requests.length}
                        label="My Requests"
                        color="pink"
                      />
                      <StatCard
                        icon="◷"
                        number={pending}
                        label="Pending Requests"
                        color="yellow"
                      />
                      <StatCard
                        icon="↗"
                        number={inProgress}
                        label="In Progress"
                        color="blue"
                      />
                      <StatCard
                        icon="✓"
                        number={completed}
                        label="Completed"
                        color="green"
                      />
                    </>
                  )}
                </section>

                <section className="chart-card">
                  <div className="section-heading chart-heading">
                    <div>
                      <p className="eyebrow">
                        {isOverviewRole
                          ? "PLATFORM ANALYTICS"
                          : "YOUR ANALYTICS"}
                      </p>
                      <h2>Donation Request Overview</h2>
                      <p className="chart-description">
                        {isOverviewRole
                          ? "A visual summary of all donation request statuses."
                          : "A visual summary of your donation request statuses."}
                      </p>
                    </div>

                    <div className="chart-total">
                      <span>Total Requests</span>
                      <strong>{totalRequests}</strong>
                    </div>
                  </div>

                  <div className="chart-content">
                    {(isOverviewRole ? chartItems : donorChartItems).map(
                      (item) => {
                        const maximum = isOverviewRole
                          ? chartMaximum
                          : donorChartMaximum;

                        const width =
                          item.value === 0
                            ? 0
                            : Math.max((item.value / maximum) * 100, 3);

                        return (
                          <div className="chart-row" key={item.label}>
                            <div className="chart-label">
                              <span className={`chart-dot ${item.color}`} />
                              <span>{item.label}</span>
                            </div>

                            <div className="chart-track">
                              <div
                                className={`chart-bar ${item.color}`}
                                style={{ width: `${width}%` }}
                              />
                            </div>

                            <strong className="chart-value">
                              {item.value}
                            </strong>
                          </div>
                        );
                      }
                    )}
                  </div>

                  <div className="chart-legend">
                    <span>
                      <i className="chart-dot chart-yellow" /> Pending
                    </span>
                    <span>
                      <i className="chart-dot chart-blue" /> In Progress
                    </span>
                    <span>
                      <i className="chart-dot chart-green" /> Completed
                    </span>
                    <span>
                      <i className="chart-dot chart-pink" /> Canceled
                    </span>
                  </div>
                </section>

                <section className="dashboard-lower">
                  <div className="activity-card">
                    <div className="section-heading">
                      <div>
                        <p className="eyebrow">
                          {isOverviewRole
                            ? "PLATFORM ACTIVITY"
                            : "YOUR ACTIVITY"}
                        </p>
                        <h2>Recent Donation Requests</h2>
                      </div>

                      <Link
                        href={
                          isOverviewRole
                            ? "/dashboard/all-blood-donation-request"
                            : "/dashboard/my-donation-requests"
                        }
                        className="view-all"
                      >
                        View All →
                      </Link>
                    </div>

                    {recentRequests.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-icon">♡</div>
                        <h3>No Donation Requests Yet</h3>
                        <p>Donation requests will appear here.</p>
                      </div>
                    ) : (
                      <div className="table-wrapper">
                        <table>
                          <thead>
                            <tr>
                              <th>Recipient</th>
                              {isOverviewRole && <th>Requester</th>}
                              <th>Blood Group</th>
                              <th>Date</th>
                              <th>Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {recentRequests.map((request) => (
                              <tr key={request._id}>
                                <td className="recipient-name">
                                  {request.recipientName}
                                </td>

                                {isOverviewRole && (
                                  <td>
                                    {request.requester?.name ||
                                      request.requesterName ||
                                      "—"}
                                  </td>
                                )}

                                <td>
                                  <span className="blood-badge">
                                    {request.bloodGroup}
                                  </span>
                                </td>

                                <td>
                                  {request.donationDate
                                    ? new Date(
                                        request.donationDate
                                      ).toLocaleDateString()
                                    : "—"}
                                </td>

                                <td>
                                  <span
                                    className={`status-badge ${request.status}`}
                                  >
                                    {request.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="quick-card">
                    <p className="eyebrow">
                      {isAdmin
                        ? "ADMIN TOOLS"
                        : isVolunteer
                          ? "VOLUNTEER TOOLS"
                          : "QUICK ACTIONS"}
                    </p>

                    <h2>
                      {isAdmin
                        ? "Manage Platform"
                        : "Make a Difference"}
                    </h2>

                    {isAdmin ? (
                      <>
                        <QuickAction
                          href="/dashboard/all-users"
                          icon="♧"
                          title="Manage Users"
                          description="View and manage platform users"
                        />
                        <QuickAction
                          href="/dashboard/all-blood-donation-request"
                          icon="♥"
                          title="All Donation Requests"
                          description="Manage all blood requests"
                        />
                        <QuickAction
                          href="/dashboard/funding"
                          icon="৳"
                          title="Funding"
                          description="View contributions and support BloodBondhu"
                        />
                        <QuickAction
                          href="/dashboard/profile"
                          icon="♙"
                          title="My Profile"
                          description="Manage your information"
                        />
                      </>
                    ) : (
                      <>
                        <QuickAction
                          href="/donation-requests"
                          icon="♡"
                          title="Browse Requests"
                          description="Find people who need blood"
                        />
                        {isVolunteer && (
                          <QuickAction
                            href="/dashboard/all-blood-donation-request"
                            icon="♥"
                            title="All Donation Requests"
                            description="Review and update blood requests"
                          />
                        )}
                        <QuickAction
                          href="/dashboard/create-donation-request"
                          icon="＋"
                          title="Create Request"
                          description="Request blood for someone"
                        />
                        <QuickAction
                          href="/dashboard/funding"
                          icon="৳"
                          title="Funding"
                          description="Support BloodBondhu with a contribution"
                        />
                        <QuickAction
                          href="/dashboard/profile"
                          icon="♙"
                          title="My Profile"
                          description="Manage your information"
                        />
                      </>
                    )}
                  </div>
                </section>
              </>
            )}

            <footer className="dashboard-footer">
              BloodBondhu · Donate Blood, Save Lives ❤️
            </footer>
          </div>
        </main>
      </div>

      <Footer />

      <style jsx global>{`
        .dashboard-page {
          min-height: 100vh;
          background: #f7f8fa;
          color: #252936;
          font-family: Arial, sans-serif;
        }

        .dashboard-layout {
          display: grid;
          grid-template-columns: 270px minmax(0, 1fr);
          min-height: calc(100vh - 82px);
        }

        .dashboard-sidebar {
          background: #fff;
          border-right: 1px solid #e9ebef;
          padding: 28px 18px 18px;
          position: sticky;
          top: 82px;
          height: calc(100vh - 82px);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          z-index: 10;
        }

        .sidebar-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 42px;
          padding: 0 8px;
        }

        .sidebar-heading-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #fff0f2;
          color: #c92345;
          font-size: 22px;
        }

        .sidebar-heading div,
        .sidebar-user-details {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .sidebar-heading strong { font-size: 15px; }
        .sidebar-heading small { color: #999; font-size: 11px; }

        .sidebar-label,
        .eyebrow {
          color: #969ba6;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }

        .sidebar-label {
          padding: 0 12px;
          margin-bottom: 15px;
        }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sidebar-link {
          min-height: 48px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-radius: 9px;
          text-decoration: none;
          color: #68717e;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
          transition: .2s;
        }

        .sidebar-link:hover,
        .sidebar-link.active {
          color: #bd1e40;
          background: #fff0f2;
        }

        .menu-icon {
          width: 22px;
          text-align: center;
          font-size: 20px;
          flex-shrink: 0;
        }

        .active-dot {
          width: 6px;
          height: 6px;
          background: #c92345;
          border-radius: 50%;
          margin-left: auto;
        }

        .sidebar-bottom {
          margin-top: auto;
          border-top: 1px solid #eee;
          padding-top: 18px;
        }

        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          color: inherit;
          min-width: 0;
        }

        .sidebar-avatar {
          width: 42px !important;
          height: 42px !important;
          min-width: 42px !important;
          max-width: 42px !important;
          min-height: 42px !important;
          max-height: 42px !important;
          border-radius: 50% !important;
          object-fit: cover !important;
          flex-shrink: 0;
          display: block;
        }

        .avatar-placeholder {
          display: grid;
          place-items: center;
          background: #fff0f2;
          color: #c92345;
          font-weight: 800;
        }

        .sidebar-user-details { min-width: 0; }

        .sidebar-user-details strong {
          font-size: 12px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .sidebar-user-details span {
          font-size: 11px;
          color: #999;
          text-transform: capitalize;
        }

        .sidebar-footer {
          font-size: 10px;
          color: #aaa;
          margin: 17px 5px 0;
        }

        .dashboard-main { min-width: 0; }

        .dashboard-breadcrumb {
          height: 68px;
          padding: 0 35px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-bottom: 1px solid #eee;
        }

        .dashboard-breadcrumb > div:first-child {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #999;
          font-size: 12px;
        }

        .dashboard-breadcrumb strong { color: #333; }
        .separator { color: #ccc; }

        .active-account {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          color: #777;
          border: 1px solid #eee;
          border-radius: 25px;
          padding: 9px 13px;
        }

        .online-dot {
          width: 7px;
          height: 7px;
          background: #36b77b;
          border-radius: 50%;
        }

        .dashboard-content {
          max-width: 1600px;
          padding: 38px 35px;
          margin: auto;
        }

        .welcome-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 32px;
        }

        .welcome-section .eyebrow { margin-bottom: 13px; }

        .welcome-section h1 {
          margin: 0;
          font-size: clamp(26px, 3vw, 36px);
          letter-spacing: -1px;
        }

        .welcome-icon {
          color: #c92345;
          margin-left: 9px;
        }

        .welcome-description {
          color: #9298a3;
          font-size: 13px;
          margin-top: 12px;
        }

        .create-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 13px 19px;
          border-radius: 8px;
          background: #c92345;
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }

        .create-button:hover { background: #a91837; }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 27px;
        }

        .admin-stats-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .stat-card {
          background: white;
          border: 1px solid #eceef1;
          border-radius: 13px;
          padding: 19px;
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          border-radius: 12px;
          display: grid;
          place-items: center;
          font-size: 23px;
        }

        .stat-icon.pink { background: #fff0f2; color: #c92345; }
        .stat-icon.yellow { background: #fff8e7; color: #d2a02e; }
        .stat-icon.blue { background: #edf5ff; color: #438bd1; }
        .stat-icon.green { background: #eaf8f1; color: #26966a; }

        .stat-number {
          font-size: 27px;
          font-weight: 800;
          margin-bottom: 7px;
        }

        .stat-label {
          font-size: 11px;
          color: #9298a3;
        }

        .chart-card {
          background: #fff;
          border: 1px solid #eceef1;
          border-radius: 13px;
          padding: 25px;
          margin-bottom: 27px;
        }

        .chart-heading {
          margin-bottom: 25px;
        }

        .chart-heading h2 {
          font-size: 19px;
          margin: 0;
        }

        .chart-description {
          color: #9298a3;
          font-size: 12px;
          margin: 8px 0 0;
        }

        .chart-total {
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: right;
        }

        .chart-total span {
          color: #9298a3;
          font-size: 11px;
        }

        .chart-total strong {
          font-size: 24px;
          color: #252936;
        }

        .chart-content {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .chart-row {
          display: grid;
          grid-template-columns: 115px minmax(0, 1fr) 35px;
          align-items: center;
          gap: 15px;
        }

        .chart-label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #68717e;
          font-size: 12px;
        }

        .chart-dot {
          display: inline-block;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .chart-yellow { background: #e5b544; }
        .chart-blue { background: #438bd1; }
        .chart-green { background: #26966a; }
        .chart-pink { background: #c92345; }

        .chart-track {
          height: 12px;
          overflow: hidden;
          border-radius: 20px;
          background: #f0f1f4;
        }

        .chart-bar {
          height: 100%;
          border-radius: 20px;
          transition: width .5s ease;
        }

        .chart-value {
          color: #444b58;
          text-align: right;
          font-size: 12px;
        }

        .chart-legend {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
          border-top: 1px solid #f0f1f3;
          margin-top: 25px;
          padding-top: 17px;
        }

        .chart-legend span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #858b96;
          font-size: 10px;
        }

        .dashboard-lower {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(250px, .9fr);
          gap: 20px;
          align-items: start;
        }

        .activity-card,
        .quick-card {
          background: white;
          border: 1px solid #eceef1;
          border-radius: 13px;
          padding: 24px;
          min-width: 0;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 22px;
        }

        .section-heading .eyebrow,
        .quick-card .eyebrow { margin-bottom: 10px; }

        .section-heading h2,
        .quick-card h2 {
          font-size: 19px;
          margin: 0;
        }

        .view-all {
          color: #c92345;
          text-decoration: none;
          font-size: 12px;
          white-space: nowrap;
        }

        .empty-state {
          min-height: 220px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          text-align: center;
          color: #999;
          font-size: 12px;
        }

        .empty-state h3 {
          color: #333;
          font-size: 16px;
          margin: 12px 0 5px;
        }

        .empty-state p { margin-bottom: 17px; }

        .empty-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          background: #fff0f2;
          color: #c92345;
          border-radius: 50%;
          font-size: 25px;
        }

        .error-panel {
          padding: 20px;
          border-radius: 10px;
          background: #fff0f2;
          color: #bd1e40;
          font-size: 13px;
          margin-bottom: 25px;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        th {
          padding: 13px 10px;
          border-bottom: 1px solid #eee;
          color: #999;
          font-size: 10px;
        }

        td {
          padding: 16px 10px;
          border-bottom: 1px solid #f0f1f3;
          color: #68717e;
          font-size: 11px;
        }

        .recipient-name {
          color: #333;
          font-weight: 700;
        }

        .blood-badge {
          padding: 5px 8px;
          border-radius: 6px;
          color: #bd1e40;
          background: #fff0f2;
          font-weight: 700;
        }

        .status-badge {
          padding: 5px 8px;
          border-radius: 20px;
          background: #fff6df;
          color: #a77b17;
          font-size: 10px;
          text-transform: capitalize;
        }

        .status-badge.done {
          background: #eaf8f1;
          color: #23885f;
        }

        .status-badge.inprogress {
          background: #edf5ff;
          color: #397bbd;
        }

        .status-badge.canceled {
          background: #fff0f2;
          color: #bd1e40;
        }

        .quick-card h2 { margin-bottom: 20px; }

        .quick-action {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 16px 0;
          border-top: 1px solid #f0f1f3;
          text-decoration: none;
          color: #333;
        }

        .quick-icon {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #fff0f2;
          color: #c92345;
          font-size: 20px;
        }

        .quick-action > span:nth-child(2) {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .quick-action strong { font-size: 12px; }

        .quick-action small {
          font-size: 10px;
          color: #999;
        }

        .quick-arrow {
          margin-left: auto;
          color: #999;
        }

        .dashboard-footer {
          padding: 27px 0 5px;
          text-align: center;
          color: #aaa;
          font-size: 10px;
        }

        .loading-box {
          min-height: 220px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #777;
          font-size: 12px;
        }

        .loading-screen {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #777;
        }

        .loader {
          width: 35px;
          height: 35px;
          border: 3px solid #fce0e5;
          border-top-color: #c92345;
          border-radius: 50%;
          animation: bbspin .8s linear infinite;
        }

        @keyframes bbspin {
          to { transform: rotate(360deg); }
        }

        @media(max-width: 1100px) {
          .dashboard-layout {
            grid-template-columns: 235px minmax(0, 1fr);
          }

          .dashboard-content { padding: 28px 20px; }

          .stats-grid,
          .admin-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .dashboard-lower { grid-template-columns: 1fr; }
        }

        @media(max-width: 700px) {
          .dashboard-layout { display: block; }

          .dashboard-sidebar {
            position: relative;
            top: auto;
            width: 100%;
            height: auto;
            min-height: auto;
            padding: 17px 14px;
          }

          .sidebar-heading { margin-bottom: 20px; }

          .sidebar-menu {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 5px;
          }

          .sidebar-link {
            min-height: 43px;
            padding: 7px;
            font-size: 10px;
            gap: 6px;
          }

          .menu-icon { font-size: 16px; }

          .sidebar-bottom { margin-top: 18px; }

          .dashboard-breadcrumb {
            height: 55px;
            padding: 0 15px;
          }

          .active-account { display: none; }

          .dashboard-content { padding: 25px 14px; }

          .welcome-section {
            align-items: flex-start;
            flex-direction: column;
          }

          .welcome-section h1 { font-size: 26px; }

          .stats-grid,
          .admin-stats-grid { gap: 9px; }

          .stat-card {
            padding: 12px;
            gap: 9px;
          }

          .stat-icon {
            width: 38px;
            height: 38px;
            font-size: 18px;
          }

          .stat-number { font-size: 22px; }
          .stat-label { font-size: 9px; }

          .chart-card { padding: 16px; }

          .chart-row {
            grid-template-columns: 95px minmax(0, 1fr) 25px;
            gap: 8px;
          }

          .chart-label { font-size: 10px; }
          .chart-legend { gap: 12px; }

          .activity-card,
          .quick-card { padding: 16px; }
        }
      `}</style>
    </div>
  );
}

function StatCard({ icon, number, label, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <div className="stat-number">{number}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function QuickAction({ href, icon, title, description }) {
  return (
    <Link href={href} className="quick-action">
      <span className="quick-icon">{icon}</span>
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <span className="quick-arrow">→</span>
    </Link>
  );
}
