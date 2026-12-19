
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function DashboardLayout({ children, title = "Overview" }) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const loadUser = () => {
      const savedUser = localStorage.getItem("bloodbondhu-user");
      const token = localStorage.getItem("bloodbondhu-token");

      if (!token || !savedUser) {
        router.replace("/");
        return;
      }

      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("bloodbondhu-user");
        router.replace("/");
      }
    };

    loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("focus", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("focus", loadUser);
    };
  }, [router]);

  const role = user?.role || "donor";

  const menuItems = [
    { label: "Overview", href: "/dashboard", icon: "▦", roles: ["donor", "admin", "volunteer"] },
    { label: "My Donation Requests", href: "/dashboard/my-donation-requests", icon: "♡", roles: ["donor"] },
    { label: "All Donation Requests", href: "/dashboard/all-blood-donation-request", icon: "♡", roles: ["admin", "volunteer"] },
    { label: "Create Donation Request", href: "/dashboard/create-donation-request", icon: "+", roles: ["donor", "admin", "volunteer"] },
    { label: "All Users", href: "/dashboard/all-users", icon: "♧", roles: ["admin"] },
    { label: "Funding", href: "/funding", icon: "৳", roles: ["admin", "volunteer"] },
    { label: "My Profile", href: "/dashboard/profile", icon: "♙", roles: ["donor", "admin", "volunteer"] },
  ];

  const visibleItems = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  const isActive = (href) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const logout = () => {
    localStorage.removeItem("bloodbondhu-token");
    localStorage.removeItem("bloodbondhu-user");

    window.dispatchEvent(new Event("bloodbondhu:logout"));

    router.replace("/");
    router.refresh();
  };

  const displayName =
    user?.name ||
    user?.displayName ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "User";

  const shortName = displayName.trim().split(/\s+/)[0] || "User";

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (!user) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <p>Loading your dashboard...</p>

        <style jsx>{`
          .dashboard-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 14px;
            background: #f8f8f9;
            color: #777;
            font-size: 13px;
          }

          .loading-spinner {
            width: 35px;
            height: 35px;
            border: 3px solid #f5dce2;
            border-top-color: #c92345;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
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
    <div className="dashboard-shell">
      {/* Top Navbar */}
      <header className="dashboard-topbar">
        <Link href="/" className="dashboard-brand">
          <span className="brand-symbol">✚</span>
          <span>
            Blood<span className="brand-red">Bondhu</span>
          </span>
        </Link>

        <nav className="topbar-links">
          <Link href="/">Home</Link>
          <Link href="/donation-requests">Donation Requests</Link>
          <Link href="/search">Find a Donor</Link>
          <Link href="/funding">Funding</Link>
        </nav>

        <div className="topbar-user">
          <Link href="/dashboard" className="top-dashboard-link">
            Dashboard <span>↗</span>
          </Link>

          <Link
            href="/dashboard/profile"
            className="top-user-profile"
            style={{
              display: "inline-flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: "9px",
              width: "max-content",
              minWidth: "max-content",
              flexShrink: 0,
              whiteSpace: "nowrap",
              overflow: "visible",
              textDecoration: "none",
            }}
          >
            {user.avatar ? (
              <img src={user.avatar} alt={shortName} />
            ) : (
              <span className="avatar-fallback">{initials}</span>
            )}

            <strong
              style={{
                display: "inline-block",
                visibility: "visible",
                opacity: 1,
                color: "#333",
                fontSize: "13px",
                fontWeight: 700,
                lineHeight: "1.3",
                whiteSpace: "nowrap",
                flexShrink: 0,
                width: "auto",
                minWidth: "max-content",
                overflow: "visible",
              }}
            >
              {shortName}
            </strong>
          </Link>

          <button className="top-logout" onClick={logout} type="button">
            Sign out
          </button>
        </div>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle dashboard menu"
          type="button"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </header>

      <div className="dashboard-body">
        {/* Sidebar */}
        <aside className={`dashboard-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-brand">
            <span className="brand-symbol">✚</span>
            <span>
              Blood<span className="brand-red">Bondhu</span>
            </span>
          </div>

          <div className="sidebar-section-label">WORKSPACE</div>

          <nav className="sidebar-navigation">
            {visibleItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`sidebar-link ${isActive(item.href) ? "active" : ""}`}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span>{item.label}</span>

                {isActive(item.href) && (
                  <span className="active-indicator" />
                )}
              </Link>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="sidebar-user-card">
              {user.avatar ? (
                <img src={user.avatar} alt={shortName} />
              ) : (
                <span className="avatar-fallback">{initials}</span>
              )}

              <div className="sidebar-user-info">
                <strong>{displayName}</strong>
                <span>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </div>
            </div>

            <button className="sidebar-logout" onClick={logout} type="button">
              <span>↪</span> Sign out
            </button>
          </div>
        </aside>

        {/* Main Dashboard Content */}
        <main className="dashboard-main">
          <div className="dashboard-breadcrumb">
            <div>
              <span>Workspace</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{title}</strong>
            </div>

            <div className="dashboard-user-mini">
              <span className="online-dot" />
              <span>Active Account</span>
            </div>
          </div>

          <div className="dashboard-content">{children}</div>
        </main>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .dashboard-shell {
          min-height: 100vh;
          background: #f7f7f8;
          color: #242424;
          font-family: Arial, Helvetica, sans-serif;
        }

        .dashboard-topbar {
          min-height: 78px;
          padding: 0 3%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #fff;
          border-bottom: 1px solid #eeeeef;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .dashboard-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          color: #202020;
          font-size: 21px;
          font-weight: 850;
          text-decoration: none;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .brand-symbol {
          width: 43px;
          height: 43px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 13px;
          background: #c92345;
          color: #fff;
          font-size: 25px;
        }

        .brand-red {
          color: #c92345;
        }

        .topbar-links {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(15px, 2.5vw, 38px);
          min-width: 0;
        }

        .topbar-links a {
          color: #666;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          white-space: nowrap;
          transition: color 0.2s;
        }

        .topbar-links a:hover,
        .top-dashboard-link:hover {
          color: #c92345;
        }

        /* Account section: dashboard, photo, name and sign out */
        .topbar-user {
          display: inline-flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-end !important;
          flex-wrap: nowrap !important;
          gap: 15px !important;
          flex: 0 0 auto !important;
          width: max-content !important;
          min-width: max-content !important;
          white-space: nowrap !important;
          overflow: visible !important;
        }

        .top-dashboard-link {
          display: inline-flex !important;
          align-items: center !important;
          flex: 0 0 auto !important;
          color: #252525;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
          white-space: nowrap;
        }

        .top-dashboard-link span {
          margin-left: 4px;
        }

        .top-user-profile {
          display: inline-flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-start !important;
          flex-wrap: nowrap !important;
          gap: 9px !important;
          flex: 0 0 auto !important;
          width: max-content !important;
          min-width: max-content !important;
          white-space: nowrap !important;
          overflow: visible !important;
          text-decoration: none !important;
        }

        .top-user-profile img,
        .top-user-profile .avatar-fallback {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          width: 39px !important;
          height: 39px !important;
          min-width: 39px !important;
          flex: 0 0 39px !important;
          border-radius: 50%;
          object-fit: cover;
        }

        .top-user-profile strong {
          display: inline-block !important;
          visibility: visible !important;
          opacity: 1 !important;
          color: #333 !important;
          font-size: 13px !important;
          font-weight: 700 !important;
          white-space: nowrap !important;
          flex: 0 0 auto !important;
        }

        .avatar-fallback {
          background: #fce8ec;
          color: #c92345;
          font-weight: 800;
        }

        .top-logout {
          display: inline-flex !important;
          align-items: center !important;
          flex: 0 0 auto !important;
          border: 0;
          background: transparent;
          color: #888;
          font-size: 12px;
          cursor: pointer;
          white-space: nowrap;
        }

        .top-logout:hover,
        .sidebar-logout:hover {
          color: #c92345;
        }

        .mobile-menu-toggle {
          display: none;
          width: 40px;
          height: 40px;
          border: 1px solid #eee;
          border-radius: 9px;
          background: #fff;
          color: #333;
          font-size: 21px;
          cursor: pointer;
        }

        .dashboard-body {
          display: grid;
          grid-template-columns: 270px minmax(0, 1fr);
          min-height: calc(100vh - 78px);
        }

        .dashboard-sidebar {
          min-height: calc(100vh - 78px);
          padding: 30px 20px 20px;
          display: flex;
          flex-direction: column;
          background: #fff;
          border-right: 1px solid #ededed;
          position: sticky;
          top: 78px;
          height: calc(100vh - 78px);
          overflow-y: auto;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 10px;
          margin-bottom: 43px;
          color: #222;
          font-size: 19px;
          font-weight: 850;
        }

        .sidebar-brand .brand-symbol {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          font-size: 23px;
        }

        .sidebar-section-label {
          padding: 0 15px;
          margin-bottom: 14px;
          color: #a1a1a1;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .sidebar-navigation {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sidebar-link {
          min-height: 48px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          gap: 13px;
          position: relative;
          border-radius: 9px;
          color: #777;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: 0.2s;
        }

        .sidebar-link:hover {
          background: #fff5f6;
          color: #c92345;
        }

        .sidebar-link.active {
          background: #fff0f2;
          color: #b82240;
          font-weight: 750;
        }

        .sidebar-icon {
          width: 20px;
          display: inline-flex;
          justify-content: center;
          font-size: 19px;
        }

        .active-indicator {
          position: absolute;
          right: 12px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #c92345;
        }

        .sidebar-bottom {
          margin-top: auto;
          padding-top: 25px;
        }

        .sidebar-user-card {
          padding: 14px 8px;
          display: flex;
          align-items: center;
          gap: 11px;
          border-top: 1px solid #eee;
        }

        .sidebar-user-card img,
        .sidebar-user-card .avatar-fallback {
          width: 39px;
          height: 39px;
          flex: 0 0 39px;
          border-radius: 50%;
          object-fit: cover;
        }

        .sidebar-user-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .sidebar-user-info strong {
          overflow: hidden;
          color: #333;
          font-size: 12px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .sidebar-user-info span {
          color: #999;
          font-size: 11px;
          text-transform: capitalize;
        }

        .sidebar-logout {
          width: 100%;
          padding: 12px 10px;
          display: flex;
          align-items: center;
          gap: 11px;
          border: 0;
          border-top: 1px solid #eee;
          background: transparent;
          color: #888;
          font-size: 12px;
          text-align: left;
          cursor: pointer;
        }

        .sidebar-logout span {
          font-size: 18px;
        }

        .dashboard-main {
          min-width: 0;
        }

        .dashboard-breadcrumb {
          height: 70px;
          padding: 0 3%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          background: #fff;
          border-bottom: 1px solid #eee;
        }

        .dashboard-breadcrumb > div:first-child {
          display: flex;
          align-items: center;
          gap: 13px;
          font-size: 12px;
        }

        .dashboard-breadcrumb span {
          color: #999;
        }

        .breadcrumb-divider {
          color: #ccc !important;
        }

        .dashboard-breadcrumb strong {
          color: #444;
          font-weight: 650;
        }

        .dashboard-user-mini {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border: 1px solid #eee;
          border-radius: 30px;
          color: #777;
          font-size: 10px;
        }

        .online-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #42b883;
        }

        .dashboard-content {
          width: 100%;
          max-width: 1600px;
          padding: 38px 3%;
          margin: 0 auto;
        }

        @media (max-width: 1050px) {
          .dashboard-body {
            grid-template-columns: 235px minmax(0, 1fr);
          }

          .dashboard-sidebar {
            padding-left: 14px;
            padding-right: 14px;
          }

          .topbar-links {
            gap: 13px;
          }

          .topbar-links a {
            font-size: 11px;
          }

          .topbar-user {
            gap: 9px !important;
          }

          .top-dashboard-link {
            font-size: 11px;
          }

          .top-user-profile strong {
            font-size: 12px !important;
          }
        }

        @media (max-width: 760px) {
          .dashboard-topbar {
            height: 68px;
            min-height: 68px;
            padding: 0 16px;
            gap: 10px;
          }

          .dashboard-brand {
            font-size: 18px;
          }

          .brand-symbol {
            width: 38px;
            height: 38px;
            font-size: 22px;
          }

          .topbar-links,
          .top-dashboard-link,
          .top-logout {
            display: none !important;
          }

          .topbar-user {
            margin-left: auto;
            width: auto !important;
            min-width: 0 !important;
          }

          .top-user-profile img,
          .top-user-profile .avatar-fallback {
            width: 35px !important;
            height: 35px !important;
            min-width: 35px !important;
            flex-basis: 35px !important;
          }

          .mobile-menu-toggle {
            display: block;
          }

          .dashboard-body {
            display: block;
            min-height: calc(100vh - 68px);
          }

          .dashboard-sidebar {
            position: fixed;
            top: 68px;
            left: 0;
            z-index: 99;
            width: min(290px, 85vw);
            height: calc(100dvh - 68px);
            min-height: 0;
            transform: translateX(-105%);
            transition: transform 0.25s ease;
            box-shadow: 10px 0 30px #00000012;
          }

          .dashboard-sidebar.sidebar-open {
            transform: translateX(0);
          }

          .sidebar-brand {
            margin-bottom: 30px;
          }

          .dashboard-breadcrumb {
            height: 58px;
            padding: 0 18px;
          }

          .dashboard-content {
            padding: 25px 16px;
          }
        }

        @media (max-width: 400px) {
          .dashboard-brand {
            gap: 7px;
            font-size: 16px;
          }

          .top-user-profile strong {
            display: none !important;
          }

          .dashboard-user-mini {
            padding: 7px 9px;
          }
        }
      `}</style>
    </div>
  );
}
