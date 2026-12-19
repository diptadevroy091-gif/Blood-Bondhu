
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthModal from "./AuthModal";

export default function Navbar({ onLogin, onRegister, user, onLogout }) {
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState(user || null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");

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

    if (user !== undefined) {
      setCurrentUser(user);
    } else {
      loadUser();
    }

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

  const displayName =
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.displayName ||
    currentUser?.username ||
    currentUser?.user?.name ||
    currentUser?.email?.split("@")[0] ||
    "User";

  const firstName = String(displayName).trim().split(/\s+/)[0] || "User";

  const closeMenu = () => setMenuOpen(false);

  // Home page callback থাকলে সেটি ব্যবহার করবে।
  // অন্য পেজে callback না থাকলে Navbar নিজেই AuthModal খুলবে।
  const handleLogin = () => {
    closeMenu();

    if (typeof onLogin === "function") {
      onLogin();
      return;
    }

    setAuthModalMode("login");
    setAuthModalOpen(true);
  };

  const handleRegister = () => {
    closeMenu();

    if (typeof onRegister === "function") {
      onRegister();
      return;
    }

    setAuthModalMode("register");
    setAuthModalOpen(true);
  };

  const handleAuthSwitch = () => {
    setAuthModalMode((previous) =>
      previous === "login" ? "register" : "login"
    );
  };

  const handleAuthSuccess = (successMessage, loggedInUser) => {
    if (loggedInUser) {
      setCurrentUser(loggedInUser);
    }

    setAuthModalOpen(false);

    window.dispatchEvent(new Event("storage"));
  };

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
    {
      href: "/search",
      label: "Find Donors",
      icon: "♡",
    },
    {
      href: "/donation-requests",
      label: "Donation Requests",
      icon: "♥",
    },
    ...(currentUser
      ? [
          {
            href: "/dashboard/funding",
            label: "Funding",
            icon: "৳",
          },
        ]
      : []),
  ];

  return (
    <>
      <header className="bb-navbar-fixed">
        <Link href="/" className="bb-brand-fixed" onClick={closeMenu}>
          <span className="bb-brand-icon-fixed">✚</span>
          <span className="bb-brand-text-fixed">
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

                <strong className="bb-name-fixed">{firstName}</strong>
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
              <button
                className="bb-login-fixed"
                onClick={handleLogin}
                type="button"
              >
                Login
              </button>

              <button
                className="bb-register-fixed"
                onClick={handleRegister}
                type="button"
              >
                Join as Donor →
              </button>
            </>
          )}
        </div>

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

          <div className={`bb-mobile-menu ${menuOpen ? "open" : ""}`}>
            <div className="bb-menu-heading">
              <div>
                <strong>BloodBondhu</strong>
                <small>Save Lives Together</small>
              </div>
              <span className="bb-menu-heart">♥</span>
            </div>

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
                      <strong>{displayName}</strong>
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
                    onClick={handleLogin}
                    type="button"
                  >
                    Login
                  </button>

                  <button
                    className="bb-mobile-register"
                    onClick={handleRegister}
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

      <AuthModal
        isOpen={authModalOpen}
        mode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSwitch={handleAuthSwitch}
        onSuccess={handleAuthSuccess}
      />

      <style jsx>{`
        .bb-navbar-fixed {
          width: 100%;
          min-height: 82px;
          padding: 12px 3%;
          box-sizing: border-box;
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: space-between;
          gap: 18px;
          background: #fff;
          border-bottom: 1px solid #eee;
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .bb-brand-fixed {
          display: inline-flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          gap: 9px !important;
          flex: 0 0 auto !important;
          white-space: nowrap !important;
          text-decoration: none !important;
        }

        .bb-brand-icon-fixed {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 48px !important;
          height: 48px !important;
          min-width: 48px !important;
          flex: 0 0 48px !important;
          border-radius: 13px;
          background: #c92345;
          color: #fff !important;
          font-size: 27px !important;
          line-height: 1 !important;
        }

        .bb-brand-text-fixed {
          display: inline-block !important;
          visibility: visible !important;
          opacity: 1 !important;
          white-space: nowrap !important;
          color: #171717 !important;
          font-family: Arial, Helvetica, sans-serif !important;
          font-size: 23px !important;
          font-weight: 800 !important;
          line-height: 1.2 !important;
          letter-spacing: -1px !important;
        }

        .bb-brand-text-fixed span {
          color: #c92345 !important;
        }

        .bb-navigation-fixed {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: center;
          gap: 25px;
          flex: 1 1 auto;
          min-width: 0;
        }

        .bb-navigation-fixed a {
          color: #555 !important;
          text-decoration: none !important;
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap !important;
        }

        .bb-navigation-fixed a:hover {
          color: #c92345 !important;
        }

        .bb-account-fixed {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: flex-end !important;
          gap: 13px !important;
          flex: 0 0 auto !important;
          width: max-content !important;
          min-width: max-content !important;
          white-space: nowrap !important;
        }

        .bb-dashboard-fixed {
          display: inline-flex !important;
          align-items: center !important;
          flex: 0 0 auto !important;
          white-space: nowrap !important;
          color: #222 !important;
          font-size: 14px;
          font-weight: 650;
          text-decoration: none !important;
        }

        .bb-profile-fixed {
          display: inline-flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: flex-start !important;
          gap: 8px !important;
          flex: 0 0 auto !important;
          width: max-content !important;
          min-width: max-content !important;
          white-space: nowrap !important;
          text-decoration: none !important;
          overflow: visible !important;
        }

        .bb-avatar-fixed {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 42px !important;
          height: 42px !important;
          min-width: 42px !important;
          flex: 0 0 42px !important;
          border-radius: 50%;
          background-color: #f3e9e9;
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          overflow: hidden;
          border: 1px solid #eee;
          color: #bd2343 !important;
          font-weight: 700;
          box-sizing: border-box;
        }

        .bb-name-fixed {
          display: inline-block !important;
          visibility: visible !important;
          opacity: 1 !important;
          position: relative !important;
          z-index: 2 !important;
          min-width: max-content !important;
          width: auto !important;
          height: auto !important;
          color: #222 !important;
          font-family: Arial, Helvetica, sans-serif !important;
          font-size: 14px !important;
          font-weight: 700 !important;
          line-height: 1.2 !important;
          white-space: nowrap !important;
          flex: 0 0 auto !important;
          overflow: visible !important;
        }

        .bb-signout-fixed {
          display: inline-flex !important;
          align-items: center !important;
          flex: 0 0 auto !important;
          border: none;
          background: transparent;
          color: #777;
          cursor: pointer;
          font-size: 13px;
          white-space: nowrap !important;
        }

        .bb-login-fixed {
          border: 0;
          background: transparent;
          color: #222;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .bb-register-fixed {
          padding: 12px 17px;
          border: 0;
          border-radius: 9px;
          background: #c92345;
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
        }

        .bb-mobile-wrapper {
          display: none;
        }

        @media (max-width: 1100px) and (min-width: 761px) {
          .bb-navbar-fixed {
            gap: 10px;
            padding-left: 14px;
            padding-right: 14px;
          }

          .bb-brand-text-fixed {
            font-size: 18px !important;
          }

          .bb-navigation-fixed {
            gap: 10px;
          }

          .bb-navigation-fixed a {
            font-size: 11px;
          }

          .bb-account-fixed {
            gap: 8px !important;
          }

          .bb-dashboard-fixed,
          .bb-name-fixed {
            font-size: 12px !important;
          }

          .bb-signout-fixed {
            font-size: 11px;
          }

          .bb-avatar-fixed {
            width: 35px !important;
            height: 35px !important;
            min-width: 35px !important;
            flex-basis: 35px !important;
          }
        }

        @media (max-width: 760px) {
          .bb-navbar-fixed {
            min-height: 68px;
            padding: 9px 14px;
            gap: 8px;
          }

          .bb-brand-icon-fixed {
            width: 38px !important;
            height: 38px !important;
            min-width: 38px !important;
            flex-basis: 38px !important;
            font-size: 22px !important;
            border-radius: 11px;
          }

          .bb-brand-text-fixed {
            font-size: 18px !important;
          }

          .bb-navigation-fixed,
          .bb-account-fixed {
            display: none !important;
          }

          .bb-mobile-wrapper {
            display: block !important;
            margin-left: auto;
            flex: 0 0 auto;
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
            font-size: 16px !important;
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
