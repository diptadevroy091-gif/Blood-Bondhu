
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import Navbar from "../components/Navbar";
import AuthModal from "../components/AuthModal";
import Footer from "../components/Footer";
import Toast from "../components/Toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const bloodGroups = [
  "All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

export default function DonationRequestsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("login");
  const [activeFilter, setActiveFilter] = useState("All");

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [toast, setToast] = useState(null);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  const openLogin = () => {
    setModalMode("login");
    setModalOpen(true);
  };

  const openRegister = () => {
    setModalMode("register");
    setModalOpen(true);
  };

  const switchModal = () => {
    setModalMode((current) =>
      current === "login" ? "register" : "login"
    );
  };

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/donation-requests/public?bloodGroup=${encodeURIComponent(activeFilter)}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, [activeFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleViewDetails = (requestId) => {
    const token = localStorage.getItem("bloodbondhu-token");

    if (!token) {
      openLogin();
      return;
    }

    window.location.href = `/donation-requests/${requestId}`;
  };

  const handleAuthSuccess = (message) => {
    setToast({
      message,
      type: "success",
    });
  };

  return (
    <>
      <Navbar
        onLogin={openLogin}
        onRegister={openRegister}
      />

      <main className="requests-page">
        <section className="requests-hero">
          <div className="requests-hero-content">
            <span className="requests-eyebrow">
              <span className="badge-dot" />
              BLOODBONDHU COMMUNITY
            </span>

            <h1>
              Every Request Is
              <br />
              A Chance to <span>Save a Life.</span>
            </h1>

            <p>
              Find people who need blood and become the reason
              someone gets another chance at life.
            </p>

            <div className="requests-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>Donation Requests</span>
            </div>
          </div>

          <div className="requests-hero-icon">
            <span>♥</span>
            <small>Donate Blood</small>
            <strong>Save Lives</strong>
          </div>
        </section>

        <section className="requests-content">
          <div className="requests-heading">
            <div>
              <span className="section-kicker">
                MAKE A DIFFERENCE
              </span>
              <h2>Blood Donation Requests</h2>
              <p>
                Find a request that matches your blood group.
              </p>
            </div>

            <div className="requests-count">
              <span>{requests.length}</span>
              <small>Available Requests</small>
            </div>
          </div>

          <div className="requests-filter">
            <div>
              <strong>Filter by blood group</strong>
              <p>Select a blood group to filter requests.</p>
            </div>

            <div className="blood-filter-list">
              {bloodGroups.map((group) => (
                <button
                  key={group}
                  type="button"
                  className={activeFilter === group ? "active" : ""}
                  onClick={() => setActiveFilter(group)}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="requests-message">
              <div className="loader" />
              <p>Loading donation requests...</p>
            </div>
          ) : error ? (
            <div className="requests-message error-message">
              <h3>Unable to Load Requests</h3>
              <p>{error}</p>
              <button onClick={fetchRequests}>Try Again</button>
            </div>
          ) : requests.length === 0 ? (
            <div className="requests-empty">
              <div className="empty-icon">♡</div>
              <h3>No Donation Requests Yet</h3>
              <p>
                {activeFilter === "All"
                  ? "There are currently no pending blood donation requests."
                  : `There are currently no pending requests for ${activeFilter} blood group.`}
              </p>

              <button
                type="button"
                onClick={() => setActiveFilter("All")}
                className="requests-reset"
              >
                View All Requests
              </button>
            </div>
          ) : (
            <div className="requests-grid">
              {requests.map((request) => (
                <article className="request-card" key={request._id}>
                  <div className="request-card-top">
                    <span className="request-blood">
                      {request.bloodGroup}
                    </span>
                    <span className="request-status">
                      Pending
                    </span>
                  </div>

                  <h3>{request.recipientName}</h3>

                  <p className="request-location">
                    <span>⌖</span>
                    {request.recipientUpazila},{" "}
                    {request.recipientDistrict}
                  </p>

                  <div className="request-details">
                    <div>
                      <small>Donation Date</small>
                      <strong>
                        {new Date(request.donationDate).toLocaleDateString(
                          "en-GB"
                        )}
                      </strong>
                    </div>

                    <div>
                      <small>Donation Time</small>
                      <strong>{request.donationTime}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="request-view-btn"
                    onClick={() => handleViewDetails(request._id)}
                  >
                    View Details <span>↗</span>
                  </button>
                </article>
              ))}
            </div>
          )}

          <div className="requests-bottom-note">
            <span>♥</span>
            <p>
              Your one donation can make a lifetime of difference.
              Be there when someone needs you.
            </p>
          </div>
        </section>
      </main>

      <Footer />

      <AuthModal
        isOpen={modalOpen}
        mode={modalMode}
        onClose={() => setModalOpen(false)}
        onSwitch={switchModal}
        onSuccess={handleAuthSuccess}
      />

      <Toast
        message={toast?.message}
        type={toast?.type || "success"}
        onClose={closeToast}
      />

      <style jsx>{`
        .requests-page {
          min-height: 100vh;
          background: #f8fafc;
          color: #172033;
        }

        .requests-hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          min-height: 390px;
          padding: 75px max(7%, calc((100% - 1200px) / 2));
          background: linear-gradient(120deg, #8d1027, #c52642 65%, #e34b5e);
          color: white;
        }

        .requests-hero-content {
          max-width: 650px;
        }

        .requests-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 15px;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 30px;
          background: rgba(255,255,255,.1);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .badge-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: white;
        }

        .requests-hero h1 {
          margin: 24px 0 16px;
          font-size: clamp(36px, 5vw, 58px);
          line-height: 1.13;
          font-weight: 800;
          letter-spacing: -2px;
        }

        .requests-hero h1 span {
          color: #ffd6d9;
        }

        .requests-hero-content > p {
          max-width: 520px;
          color: rgba(255,255,255,.85);
          line-height: 1.8;
          font-size: 15px;
        }

        .requests-breadcrumb {
          display: flex;
          gap: 11px;
          margin-top: 30px;
          font-size: 13px;
          color: rgba(255,255,255,.8);
        }

        .requests-breadcrumb a {
          color: white;
          text-decoration: none;
        }

        .requests-hero-icon {
          width: 230px;
          height: 230px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255,255,255,.3);
          border-radius: 50%;
          background: rgba(255,255,255,.1);
        }

        .requests-hero-icon span {
          font-size: 75px;
          line-height: 1.2;
        }

        .requests-hero-icon small {
          margin-top: 8px;
          font-size: 12px;
        }

        .requests-hero-icon strong {
          font-size: 21px;
        }

        .requests-content {
          max-width: 1200px;
          margin: auto;
          padding: 75px 24px;
        }

        .requests-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 35px;
        }

        .section-kicker {
          color: #c52642;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .requests-heading h2 {
          margin: 10px 0;
          font-size: clamp(27px, 4vw, 36px);
          font-weight: 800;
        }

        .requests-heading p,
        .requests-filter p {
          color: #758094;
          font-size: 14px;
          line-height: 1.7;
        }

        .requests-count {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 135px;
          min-height: 90px;
          border: 1px solid #f0d9de;
          border-radius: 15px;
          background: white;
        }

        .requests-count span {
          color: #c52642;
          font-size: 30px;
          font-weight: 800;
        }

        .requests-count small {
          color: #758094;
          font-size: 11px;
        }

        .requests-filter {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 25px;
          padding: 25px;
          border: 1px solid #edf0f4;
          border-radius: 18px;
          background: white;
        }

        .requests-filter strong {
          font-size: 15px;
        }

        .requests-filter p {
          margin-top: 6px;
        }

        .blood-filter-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .blood-filter-list button {
          min-width: 43px;
          padding: 10px 13px;
          border: 1px solid #e8eaf0;
          border-radius: 9px;
          background: white;
          color: #4b5565;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .blood-filter-list button.active,
        .blood-filter-list button:hover {
          border-color: #c52642;
          background: #c52642;
          color: white;
        }

        .requests-message,
        .requests-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin-top: 30px;
          padding: 65px 20px;
          border: 1px dashed #e2e6ed;
          border-radius: 18px;
          background: white;
          text-align: center;
        }

        .requests-message p,
        .requests-empty p {
          margin-top: 10px;
          color: #758094;
          font-size: 14px;
          line-height: 1.7;
        }

        .loader {
          width: 36px;
          height: 36px;
          border: 4px solid #f3dce1;
          border-top-color: #c52642;
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .error-message button,
        .requests-reset {
          margin-top: 22px;
          padding: 12px 20px;
          border: 0;
          border-radius: 9px;
          background: #c52642;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        .empty-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 75px;
          height: 75px;
          border-radius: 50%;
          background: #fff0f2;
          color: #c52642;
          font-size: 42px;
        }

        .requests-empty h3 {
          margin-top: 22px;
          font-size: 21px;
          font-weight: 800;
        }

        .requests-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          margin-top: 30px;
        }

        .request-card {
          padding: 23px;
          border: 1px solid #edf0f4;
          border-radius: 17px;
          background: white;
          box-shadow: 0 8px 25px rgba(20,30,50,.035);
        }

        .request-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .request-blood {
          padding: 9px 13px;
          border-radius: 9px;
          background: #fff0f2;
          color: #c52642;
          font-size: 17px;
          font-weight: 800;
        }

        .request-status {
          color: #a66b13;
          font-size: 12px;
          font-weight: 700;
        }

        .request-card h3 {
          margin-top: 22px;
          font-size: 19px;
          font-weight: 800;
        }

        .request-location {
          margin-top: 9px;
          color: #758094;
          font-size: 13px;
        }

        .request-location span {
          margin-right: 7px;
          color: #c52642;
        }

        .request-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 23px;
          padding: 15px 0;
          border-top: 1px solid #edf0f4;
          border-bottom: 1px solid #edf0f4;
        }

        .request-details div {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .request-details small {
          color: #8992a1;
          font-size: 11px;
        }

        .request-details strong {
          font-size: 13px;
        }

        .request-view-btn {
          display: flex;
          justify-content: space-between;
          width: 100%;
          margin-top: 18px;
          padding: 12px 15px;
          border: 0;
          border-radius: 9px;
          background: #c52642;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        .requests-bottom-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 45px;
          color: #758094;
          font-size: 13px;
          text-align: center;
        }

        .requests-bottom-note span {
          color: #c52642;
          font-size: 20px;
        }

        @media (max-width: 900px) {
          .requests-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .requests-hero {
            min-height: auto;
            padding: 60px 24px;
          }

          .requests-hero-icon {
            display: none;
          }

          .requests-hero h1 {
            font-size: 39px;
          }

          .requests-content {
            padding: 50px 18px;
          }

          .requests-heading {
            align-items: flex-start;
          }

          .requests-count {
            min-width: 90px;
            min-height: 75px;
          }

          .requests-count span {
            font-size: 24px;
          }

          .requests-filter {
            align-items: flex-start;
            padding: 20px;
          }

          .blood-filter-list {
            width: 100%;
          }

          .blood-filter-list button {
            flex: 1;
          }
        }

        @media (max-width: 480px) {
          .requests-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
