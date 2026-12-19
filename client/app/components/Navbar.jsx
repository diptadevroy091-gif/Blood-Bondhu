
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar({ onLogin, onRegister, user, onLogout }) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(user || null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const loadUser = () => {
      try {
        const saved = localStorage.getItem("bloodbondhu-user");
        setCurrentUser(saved ? JSON.parse(saved) : null);
      } catch {
        setCurrentUser(null);
      }
    };

    if (user !== undefined) setCurrentUser(user);
    else loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("focus", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("focus", loadUser);
    };
  }, [user]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const firstName =
    currentUser?.name?.trim().split(/\s+/)[0] || "User";

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    Object.keys(localStorage)
      .filter((key) => key.startsWith("bloodbondhu-chat-"))
      .forEach((key) => localStorage.removeItem(key));

    localStorage.removeItem("bloodbondhu-token");
    localStorage.removeItem("bloodbondhu-user");

    window.dispatchEvent(new Event("bloodbondhu:logout"));

    setCurrentUser(null);
    closeMenu();
    onLogout?.();
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home", icon: "⌂" },
    { href: "/search", label: "Find Donors", icon: "♡" },
    {
      href: "/donation-requests",
      label: "Donation Requests",
      icon: "♥",
    },
  ];

  return (
    <>
      <header className="bb-navbar-fixed">
  <Link
    href="/"
    className="bb-brand-fixed"
    onClick={closeMenu}
    style={{
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: "9px",
      flexShrink: 0,
      whiteSpace: "nowrap",
      textDecoration: "none",
    }}
  >
    <span className="bb-brand-icon-fixed">✚</span>

    <span
      className="bb-brand-text-fixed"
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        lineHeight: 1,
      }}
    >
      Blood<span>Bondhu</span>
    </span>
  </Link>

        <nav className="bb-navigation-fixed">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="bb-account-fixed">
          {currentUser ? (
            <>
              <Link href="/dashboard" className="bb-dashboard-fixed">
                Dashboard ↗
              </Link>

              <Link href="/dashboard/profile" className="bb-profile-fixed">
                <span
                  className="bb-avatar-fixed"
                  style={{
                    backgroundImage: currentUser.avatar
                      ? `url("${currentUser.avatar}")`
                      : "none",
                  }}
                >
                  {!currentUser.avatar && firstName.charAt(0).toUpperCase()}
                </span>
                <span className="bb-name-fixed">{firstName}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="bb-signout-fixed"
                type="button"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button className="login-btn" onClick={onLogin} type="button">
                Login
              </button>
              <button
                className="primary-btn nav-register"
                onClick={onRegister}
                type="button"
              >
                Join as Donor →
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="bb-mobile-wrapper" ref={menuRef}>
          <button
            className={`bb-menu-toggle ${menuOpen ? "active" : ""}`}
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            type="button"
          >
            <span />
            <span />
            <span />
          </button>

          {/* Floating Panel */}
          <div className={`bb-mobile-menu ${menuOpen ? "open" : ""}`}>
            <div className="bb-menu-heading">
              <div>
                <strong>BloodBondhu</strong>
                <small>Save Lives Together</small>
              </div>
              <span className="bb-menu-heart">♥</span>
            </div>

            {/* Navigation */}
            <nav className="bb-mobile-navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="bb-mobile-link"
                >
                  <span className="bb-link-icon">{link.icon}</span>
                  <span className="bb-link-label">{link.label}</span>
                  <span className="bb-link-arrow">›</span>
                </Link>
              ))}
            </nav>

            {/* Account */}
            <div className="bb-mobile-account">
              {currentUser ? (
                <>
                  <div className="bb-mobile-user">
                    <span
                      className="bb-avatar-fixed"
                      style={{
                        backgroundImage: currentUser.avatar
                          ? `url("${currentUser.avatar}")`
                          : "none",
                      }}
                    >
                      {!currentUser.avatar &&
                        firstName.charAt(0).toUpperCase()}
                    </span>

                    <div className="bb-mobile-user-info">
                      <strong>{currentUser.name || firstName}</strong>
                      <small>{currentUser.role || "Member"}</small>
                    </div>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="bb-mobile-link bb-account-link"
                  >
                    <span className="bb-link-icon">▦</span>
                    <span className="bb-link-label">My Dashboard</span>
                    <span className="bb-link-arrow">›</span>
                  </Link>

                  <Link
                    href="/dashboard/profile"
                    onClick={closeMenu}
                    className="bb-mobile-link bb-account-link"
                  >
                    <span className="bb-link-icon">♙</span>
                    <span className="bb-link-label">My Profile</span>
                    <span className="bb-link-arrow">›</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="bb-mobile-signout"
                    type="button"
                  >
                    ↗ Sign out
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="bb-mobile-login"
                    onClick={() => {
                      closeMenu();
                      onLogin?.();
                    }}
                    type="button"
                  >
                    Login
                  </button>

                  <button
                    className="bb-mobile-register"
                    onClick={() => {
                      closeMenu();
                      onRegister?.();
                    }}
                    type="button"
                  >
                    Join as Donor →
                  </button>
                </>
              )}
            </div>

            <div className="bb-menu-footer">
              BloodBondhu © 2026
            </div>
          </div>
        </div>
      </header>

      <style jsx>{`
        .bb-navbar-fixed {
          width: 100%;
          min-height: 82px;
          padding: 12px 3%;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #fff;
          border-bottom: 1px solid #eee;
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .bb-brand-fixed {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          text-decoration: none;
          white-space: nowrap;
        }

        .bb-brand-icon-fixed {
          width: 48px;
          height: 48px;
          flex: 0 0 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 13px;
          background: #c92345;
          color: #fff;
          font-size: 27px;
        }

        .bb-brand-text-fixed {
          font-size: 23px;
          font-weight: 800;
          color: #171717;
        }

        .bb-brand-text-fixed span {
          color: #c92345;
        }

        .bb-navigation-fixed {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 28px;
          flex: 1;
        }

        .bb-navigation-fixed a {
          color: #555;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
        }

        .bb-navigation-fixed a:hover {
          color: #c92345;
        }

        .bb-account-fixed {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 18px;
          flex-shrink: 0;
        }

        .bb-dashboard-fixed {
          color: #222;
          font-size: 14px;
          font-weight: 650;
          text-decoration: none;
          white-space: nowrap;
        }

        .bb-profile-fixed {
          display: flex;
          align-items: center;
          gap: 9px;
          text-decoration: none;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .bb-avatar-fixed {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          min-width: 42px;
          flex: 0 0 42px;
          border-radius: 50%;
          background-color: #f3e9e9;
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          overflow: hidden;
          border: 1px solid #eee;
          color: #bd2343;
          font-weight: 700;
          box-sizing: border-box;
        }

        .bb-name-fixed {
          color: #222;
          font-size: 14px;
          font-weight: 650;
        }

        .bb-signout-fixed {
          border: none;
          background: transparent;
          color: #777;
          cursor: pointer;
          font-size: 13px;
          white-space: nowrap;
        }

        .bb-mobile-wrapper {
          display: none;
        }

        @media (max-width: 900px) {
          .bb-navbar-fixed {
            gap: 12px;
            padding-left: 16px;
            padding-right: 16px;
          }

          .bb-brand-text-fixed {
            font-size: 20px;
          }

          .bb-navigation-fixed {
            gap: 14px;
          }

          .bb-navigation-fixed a {
            font-size: 12px;
          }

          .bb-account-fixed {
            gap: 10px;
          }
        }

        @media (max-width: 760px) {
          .bb-navbar-fixed {
            min-height: 68px;
            padding: 9px 14px;
            gap: 8px;
          }

          .bb-brand-icon-fixed {
            width: 38px;
            height: 38px;
            flex-basis: 38px;
            font-size: 22px;
            border-radius: 11px;
          }

          .bb-brand-text-fixed {
            font-size: 18px;
          }

          .bb-navigation-fixed,
          .bb-account-fixed {
            display: none;
          }

          .bb-mobile-wrapper {
            display: block;
            margin-left: auto;
          }

          .bb-menu-toggle {
            width: 40px;
            height: 40px;
            padding: 9px;
            border: 1px solid #f0dce1;
            border-radius: 11px;
            background: #fff;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 5px;
          }

          .bb-menu-toggle span {
            display: block;
            width: 20px;
            height: 2px;
            border-radius: 5px;
            background: #c92345;
            transition: 0.2s;
          }

          .bb-menu-toggle.active span:nth-child(1) {
            transform: translateY(7px) rotate(45deg);
          }

          .bb-menu-toggle.active span:nth-child(2) {
            opacity: 0;
          }

          .bb-menu-toggle.active span:nth-child(3) {
            transform: translateY(-7px) rotate(-45deg);
          }

          /* Compact Floating Panel */
          .bb-mobile-menu {
            position: fixed;
            top: 76px;
            right: 12px;
            width: min(310px, calc(100vw - 24px));
            max-height: calc(100dvh - 90px);
            overflow-y: auto;
            overscroll-behavior: contain;
            box-sizing: border-box;
            padding: 13px;
            background: #fff;
            border: 1px solid #f0e4e7;
            border-radius: 16px;
            box-shadow: 0 15px 40px rgba(42, 15, 23, 0.18);
            z-index: 2000;

            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transform: translateY(-8px) scale(0.98);
            transform-origin: top right;
            transition:
              opacity 0.2s ease,
              visibility 0.2s ease,
              transform 0.2s ease;
          }

          .bb-mobile-menu.open {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translateY(0) scale(1);
          }

          .bb-mobile-menu::-webkit-scrollbar {
            width: 4px;
          }

          .bb-mobile-menu::-webkit-scrollbar-thumb {
            background: #e8bdc7;
            border-radius: 10px;
          }

          .bb-menu-heading {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 2px 3px 10px;
            border-bottom: 1px solid #f2e9eb;
          }

          .bb-menu-heading strong {
            display: block;
            color: #242124;
            font-size: 15px;
            font-weight: 800;
          }

          .bb-menu-heading small {
            display: block;
            margin-top: 2px;
            color: #999;
            font-size: 10px;
          }

          .bb-menu-heart {
            width: 31px;
            height: 31px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 9px;
            background: #fff0f3;
            color: #c92345;
            font-size: 17px;
          }

          /* Icon and label always in one row */
          .bb-mobile-navigation {
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding: 9px 0;
          }

          .bb-mobile-link {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 10px !important;
            width: 100%;
            min-height: 39px;
            padding: 5px 8px;
            box-sizing: border-box;
            border-radius: 9px;
            color: #444;
            text-decoration: none;
            font-size: 13px;
            font-weight: 650;
            white-space: nowrap;
            transition: background 0.2s ease;
          }

          .bb-mobile-link:hover {
            background: #fff0f3;
            color: #c92345;
          }

          .bb-link-icon {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
            width: 28px;
            height: 28px;
            min-width: 28px;
            flex: 0 0 28px;
            border-radius: 8px;
            background: #fff0f3;
            color: #c92345;
            font-size: 16px;
            line-height: 1;
          }

          .bb-link-label {
            display: inline-block !important;
            flex: 1;
            min-width: 0;
            color: inherit;
            line-height: 1.3;
          }

          .bb-link-arrow {
            display: inline-block !important;
            margin-left: auto;
            color: #aaa;
            font-size: 19px;
            line-height: 1;
          }

          /* Account Section */
          .bb-mobile-account {
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding-top: 9px;
            border-top: 1px solid #f2e9eb;
          }

          .bb-mobile-user {
            display: flex;
            align-items: center;
            gap: 9px;
            padding: 2px 3px 9px;
          }

          .bb-mobile-user .bb-avatar-fixed {
            width: 37px;
            height: 37px;
            min-width: 37px;
            flex-basis: 37px;
          }

          .bb-mobile-user-info {
            min-width: 0;
          }

          .bb-mobile-user-info strong {
            display: block;
            color: #282428;
            font-size: 12px;
            font-weight: 750;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .bb-mobile-user-info small {
            display: block;
            margin-top: 2px;
            color: #999;
            font-size: 10px;
            text-transform: capitalize;
          }

          .bb-account-link {
            min-height: 36px;
          }

          .bb-mobile-signout {
            width: 100%;
            min-height: 37px;
            margin-top: 6px;
            border: 1px solid #f3d5dc;
            border-radius: 9px;
            background: #fff1f4;
            color: #c92345;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }

          .bb-mobile-login,
          .bb-mobile-register {
            width: 100%;
            min-height: 38px;
            margin: 3px 0;
            border-radius: 9px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 700;
          }

          .bb-mobile-login {
            background: #fff;
            color: #c92345;
            border: 1px solid #e9bdc7;
          }

          .bb-mobile-register {
            background: #c92345;
            color: #fff;
            border: 1px solid #c92345;
          }

          .bb-menu-footer {
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid #f2e9eb;
            color: #aaa;
            font-size: 9px;
            text-align: center;
          }
        }

        @media (max-width: 380px) {
          .bb-navbar-fixed {
            padding-left: 10px;
            padding-right: 10px;
          }

          .bb-brand-text-fixed {
            font-size: 16px;
          }

          .bb-menu-toggle {
            width: 38px;
            height: 38px;
          }

          .bb-mobile-menu {
            right: 10px;
            width: calc(100vw - 20px);
            max-height: calc(100dvh - 86px);
          }
        }
      `}</style>
    </>
  );
}
