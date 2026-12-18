
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar({ onLogin, onRegister, user, onLogout }) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(user || null);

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

  const firstName =
    currentUser?.name?.trim().split(/\s+/)[0] || "User";

  const handleLogout = () => {
    localStorage.removeItem("bloodbondhu-token");
    localStorage.removeItem("bloodbondhu-user");
    setCurrentUser(null);
    onLogout?.();
    router.push("/");
  };

  const rowStyle = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  };

  return (
    <>
      <header className="bb-navbar-fixed" style={rowStyle}>
        {/* Logo */}
        <Link
          href="/"
          className="bb-brand-fixed"
          style={{
            ...rowStyle,
            gap: "10px",
            flexShrink: 0,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          <span className="bb-brand-icon-fixed">✚</span>

          <span className="bb-brand-text-fixed">
            Blood<span>Bondhu</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className="bb-navigation-fixed" style={rowStyle}>
          <Link href="/">Home</Link>
          <Link href="/donation-requests">Donation Requests</Link>
        </nav>

        {/* Account */}
        <div className="bb-account-fixed" style={rowStyle}>
          {currentUser ? (
            <>
              <Link href="/dashboard" className="bb-dashboard-fixed">
                Dashboard <span>↗</span>
              </Link>

              <Link
                href="/dashboard/profile"
                className="bb-profile-fixed"
                style={{
                  ...rowStyle,
                  gap: "9px",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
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

                <span className="bb-name-fixed">{firstName}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="bb-signout-fixed"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button className="login-btn" onClick={onLogin}>
                Login
              </button>

              <button
                className="primary-btn nav-register"
                onClick={onRegister}
              >
                Join as Donor ↗
              </button>
            </>
          )}
        </div>
      </header>

      <style jsx>{`
        .bb-navbar-fixed {
          width: 100%;
          min-height: 82px;
          padding: 12px 3%;
          box-sizing: border-box;
          justify-content: space-between !important;
          gap: 20px;
          background: #fff;
          border-bottom: 1px solid #eee;
          position: sticky;
          top: 0;
          z-index: 1000;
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
          color: white;
          font-size: 27px;
        }

        .bb-brand-text-fixed {
          display: inline-block;
          font-size: 23px;
          font-weight: 800;
          color: #171717;
        }

        .bb-brand-text-fixed span {
          color: #c92345;
        }

        .bb-navigation-fixed {
          justify-content: center;
          gap: 32px;
          flex: 1;
        }

        .bb-navigation-fixed a {
          color: #555;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
        }

        .bb-account-fixed {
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
          display: inline-block;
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

        @media (max-width: 760px) {
          .bb-navbar-fixed {
            min-height: 70px;
            padding: 10px 12px;
            gap: 8px;
          }

          .bb-brand-icon-fixed {
            width: 38px;
            height: 38px;
            flex-basis: 38px;
            font-size: 22px;
          }

          .bb-brand-text-fixed {
            font-size: 17px;
          }

          .bb-navigation-fixed {
            display: none;
          }

          .bb-account-fixed {
            gap: 9px;
          }

          .bb-name-fixed {
            display: none;
          }

          .bb-avatar-fixed {
            width: 35px;
            height: 35px;
            min-width: 35px;
            flex-basis: 35px;
          }

          .bb-dashboard-fixed {
            font-size: 12px;
          }

          .bb-signout-fixed {
            font-size: 11px;
          }
        }
      `}</style>
    </>
  );
}
