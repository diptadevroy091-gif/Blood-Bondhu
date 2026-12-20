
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const menuRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const loadUser = () => {
      try {
        const saved = localStorage.getItem("bloodbondhu-user");
        setCurrentUser(saved ? JSON.parse(saved) : null);
      } catch {
        setCurrentUser(null);
      }
    };

    if (user) setCurrentUser(user);
    else loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("focus", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("focus", loadUser);
    };
  }, [user]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const displayName =
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.displayName ||
    currentUser?.username ||
    currentUser?.user?.name ||
    currentUser?.email?.split("@")[0] ||
    "User";

  const firstName = String(displayName).trim().split(/\s+/)[0] || "User";
  const avatar = currentUser?.avatar || currentUser?.user?.avatar || "";

  const closeMenu = () => setMenuOpen(false);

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
    if (loggedInUser) setCurrentUser(loggedInUser);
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
    setMenuOpen(false);
    setProfileMenuOpen(false);

    onLogout?.();
    router.push("/");
  };

  const navLinks = [
    { href: "/search", label: "Find Donors", icon: "♡" },
    { href: "/donation-requests", label: "Donation Requests", icon: "♥" },
    ...(currentUser
      ? [{ href: "/dashboard/funding", label: "Funding", icon: "৳" }]
      : []),
  ];

  const avatarStyle = avatar
    ? { backgroundImage: `url("${avatar}")` }
    : {};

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

              <div className="bb-profile-dropdown" ref={profileRef}>
                <button
                  type="button"
                  className="bb-profile-pill"
                  onClick={() =>
                    setProfileMenuOpen((previous) => !previous)
                  }
                  aria-expanded={profileMenuOpen}
                >
                  <span className="bb-profile-avatar" style={avatarStyle}>
                    {!avatar && firstName.charAt(0).toUpperCase()}
                  </span>

                  <span className="bb-profile-name">
                    {displayName}
                  </span>

                  <span
                    className={`bb-profile-chevron ${
                      profileMenuOpen ? "rotated" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>

                <div
                  className={`bb-profile-dropdown-menu ${
                    profileMenuOpen ? "open" : ""
                  }`}
                >
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    ♙ My Profile
                  </Link>

                  <Link
                    href="/dashboard"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    ▦ My Dashboard
                  </Link>

                  <button type="button" onClick={handleLogout}>
                    ↗ Sign out
                  </button>
                </div>
              </div>

              {/* Always visible Sign out button */}
              <button
                type="button"
                className="bb-signout-fixed"
                onClick={handleLogout}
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
                    <span className="bb-mobile-avatar" style={avatarStyle}>
                      {!avatar && firstName.charAt(0).toUpperCase()}
                    </span>

                    <div className="bb-mobile-user-info">
                      <strong>{displayName}</strong>
                      <small>{currentUser.role || "Member"}</small>
                    </div>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="bb-mobile-link"
                  >
                    <span className="bb-link-icon">▦</span>
                    <span className="bb-link-label">My Dashboard</span>
                    <span className="bb-link-arrow">›</span>
                  </Link>

                  <Link
                    href="/dashboard/profile"
                    onClick={closeMenu}
                    className="bb-mobile-link"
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
          display: flex;
          flex-direction: row;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          background: #fff;
          border-bottom: 1px solid #eee;
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .bb-brand-fixed {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          flex: 0 0 auto;
          white-space: nowrap;
          text-decoration: none;
        }

        .bb-brand-icon-fixed {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          min-width: 48px;
          flex: 0 0 48px;
          border-radius: 13px;
          background: #c92345;
          color: #fff;
          font-size: 27px;
          line-height: 1;
        }

        .bb-brand-text-fixed {
          display: inline-block;
          white-space: nowrap;
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 23px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -1px;
        }

        .bb-brand-text-fixed span {
          color: #c92345;
        }

        .bb-navigation-fixed {
          display: flex;
          flex-direction: row;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: center;
          gap: 25px;
          flex: 1 1 auto;
          min-width: 0;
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
          display: inline-flex;
          flex-direction: row;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex: 0 0 auto;
          white-space: nowrap;
        }

        .bb-dashboard-fixed {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #222;
          font-size: 14px;
          font-weight: 650;
          line-height: 1.2;
          text-decoration: none;
          white-space: nowrap;
        }

        .bb-profile-dropdown {
          position: relative;
          display: inline-flex;
          align-items: center;
          flex: 0 0 auto;
        }

        .bb-profile-pill {
          display: inline-flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 10px !important;
          height: 56px !important;
          min-height: 56px !important;
          width: max-content !important;
          padding: 5px 13px 5px 6px !important;
          margin: 0 !important;
          border: 1px solid #e8e8e8 !important;
          border-radius: 999px !important;
          background: #fff !important;
          color: #222 !important;
          cursor: pointer;
          box-sizing: border-box !important;
          font-family: Arial, Helvetica, sans-serif !important;
          white-space: nowrap !important;
          line-height: 1 !important;
        }

        .bb-profile-avatar {
          display: inline-flex !important;
          flex: 0 0 42px !important;
          align-items: center !important;
          justify-content: center !important;
          width: 42px !important;
          height: 42px !important;
          min-width: 42px !important;
          min-height: 42px !important;
          max-width: 42px !important;
          max-height: 42px !important;
          border: 1px solid #eee;
          border-radius: 50%;
          overflow: hidden;
          box-sizing: border-box;
          background-color: #f3e9e9;
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;
          color: #bd2343;
          font-size: 15px;
          font-weight: 700;
          line-height: 1;
        }

        .bb-profile-name {
          display: inline-flex !important;
          flex: 0 0 auto !important;
          align-items: center !important;
          align-self: center !important;
          height: auto !important;
          margin: 0 !important;
          padding: 0 !important;
          color: #222 !important;
          font-family: Arial, Helvetica, sans-serif !important;
          font-size: 14px !important;
          font-weight: 700 !important;
          line-height: 1.2 !important;
          white-space: nowrap !important;
          vertical-align: middle !important;
        }

        .bb-profile-chevron {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          color: #777;
          font-size: 13px;
          transition: transform 0.2s ease;
        }

        .bb-profile-chevron.rotated {
          transform: rotate(180deg);
        }

        .bb-profile-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 190px;
          padding: 7px;
          border: 1px solid #eee;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
          display: none;
          flex-direction: column;
          gap: 3px;
          z-index: 1500;
        }

        .bb-profile-dropdown-menu.open {
          display: flex;
        }

        .bb-profile-dropdown-menu a,
        .bb-profile-dropdown-menu button {
          display: flex;
          align-items: center;
          width: 100%;
          min-height: 39px;
          padding: 9px 11px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #444;
          text-decoration: none;
          text-align: left;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .bb-profile-dropdown-menu a:hover,
        .bb-profile-dropdown-menu button:hover {
          background: #fff0f3;
          color: #c92345;
        }

        /* Always visible desktop Sign out */
        .bb-signout-fixed {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          flex: 0 0 auto !important;
          width: auto !important;
          min-width: max-content !important;
          min-height: 42px !important;
          padding: 0 5px !important;
          margin: 0 !important;
          border: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          color: #777 !important;
          font-family: Arial, Helvetica, sans-serif !important;
          font-size: 13px !important;
          font-weight: 600 !important;
          line-height: 1.2 !important;
          white-space: nowrap !important;
          cursor: pointer !important;
          visibility: visible !important;
          opacity: 1 !important;
        }

        .bb-signout-fixed:hover {
          color: #c92345 !important;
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
            font-size: 18px;
          }

          .bb-navigation-fixed {
            gap: 10px;
          }

          .bb-navigation-fixed a {
            font-size: 11px;
          }

          .bb-account-fixed {
            gap: 7px;
          }

          .bb-dashboard-fixed {
            font-size: 12px;
          }

          .bb-profile-pill {
            height: 44px !important;
            min-height: 44px !important;
            gap: 6px !important;
            padding: 4px 9px 4px 4px !important;
          }

          .bb-profile-avatar {
            width: 34px !important;
            height: 34px !important;
            min-width: 34px !important;
            min-height: 34px !important;
            flex-basis: 34px !important;
          }

          .bb-profile-name {
            font-size: 11px !important;
          }

          .bb-signout-fixed {
            font-size: 11px !important;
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
            min-width: 38px;
            flex-basis: 38px;
            font-size: 22px;
            border-radius: 11px;
          }

          .bb-brand-text-fixed {
            font-size: 18px;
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
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            gap: 9px !important;
            padding: 2px 3px 9px;
          }

          .bb-mobile-avatar {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: 0 0 42px;
            width: 42px;
            height: 42px;
            border: 1px solid #eee;
            border-radius: 50%;
            overflow: hidden;
            background-color: #f3e9e9;
            background-position: center;
            background-size: cover;
            color: #bd2343;
            font-weight: 700;
          }

          .bb-mobile-user-info {
            min-width: 0;
            flex: 1;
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
