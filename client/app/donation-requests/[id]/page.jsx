
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Navbar from "../../components/Navbar";
import AuthModal from "../../components/AuthModal";
import Footer from "../../components/Footer";
import Toast from "../../components/Toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function DonationRequestDetails() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id;

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("login");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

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

  const fetchDetails = useCallback(async () => {
    const token = localStorage.getItem("bloodbondhu-token");

    if (!token) {
      setLoading(false);
      openLogin();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/donation-requests/${requestId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load request.");
      }

      setRequest(data.request);
      setUser(
        JSON.parse(localStorage.getItem("bloodbondhu-user") || "null")
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    if (requestId) fetchDetails();
  }, [requestId, fetchDetails]);

  const handleAuthSuccess = (message, loggedInUser) => {
    if (loggedInUser) setUser(loggedInUser);

    showToast(message);

    setTimeout(() => {
      fetchDetails();
    }, 300);
  };

  const handleDonate = async () => {
    const token = localStorage.getItem("bloodbondhu-token");

    if (!token) {
      setConfirmOpen(false);
      openLogin();
      return;
    }

    try {
      setDonating(true);

      const response = await fetch(
        `${API_URL}/donation-requests/${requestId}/donate`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Donation confirmation failed.");
      }

      setRequest(data.request || null);
      setConfirmOpen(false);

      showToast("Thank you! You are now helping save a life.");

      await fetchDetails();
    } catch (err) {
      showToast(err.message || "Donation failed.", "error");
    } finally {
      setDonating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const currentUserId = user?.id || user?._id;
  const requesterId =
    request?.requester?._id || request?.requester;

  const isOwnRequest =
    currentUserId &&
    requesterId &&
    String(currentUserId) === String(requesterId);

  const canDonate =
    user?.role === "donor" &&
    request?.status === "pending" &&
    !isOwnRequest;

  return (
    <>
      <Navbar
        onLogin={openLogin}
        onRegister={openRegister}
      />

      <main className="details-page">
        <div className="details-container">
          <button
            className="back-btn"
            onClick={() => router.push("/donation-requests")}
          >
            ← Back to Donation Requests
          </button>

          {loading ? (
            <div className="details-state">
              <div className="loader" />
              <p>Loading donation request...</p>
            </div>
          ) : error ? (
            <div className="details-state">
              <h2>Unable to Load Request</h2>
              <p>{error}</p>
              <button onClick={fetchDetails}>Try Again</button>
            </div>
          ) : request ? (
            <>
              <section className="details-header">
                <div>
                  <span className="details-kicker">
                    BLOODBONDHU / DONATION DETAILS
                  </span>

                  <h1>Donation Request Details</h1>

                  <p>
                    Your support can make a difference in someone's life.
                  </p>
                </div>

                <div className="blood-circle">
                  <span>{request.bloodGroup}</span>
                  <small>Blood Group</small>
                </div>
              </section>

              <section className="details-card">
                <div className="details-card-heading">
                  <div>
                    <span className="details-kicker">
                      PATIENT INFORMATION
                    </span>
                    <h2>{request.recipientName}</h2>
                  </div>

                  <span className={`status-badge ${request.status}`}>
                    {request.status}
                  </span>
                </div>

                <div className="details-grid">
                  <div className="detail-item">
                    <span>Recipient Name</span>
                    <strong>{request.recipientName}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Blood Group</span>
                    <strong>{request.bloodGroup}</strong>
                  </div>

                  <div className="detail-item">
                    <span>District</span>
                    <strong>{request.recipientDistrict}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Upazila</span>
                    <strong>{request.recipientUpazila}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Hospital Name</span>
                    <strong>{request.hospitalName}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Donation Date</span>
                    <strong>{formatDate(request.donationDate)}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Donation Time</span>
                    <strong>{request.donationTime}</strong>
                  </div>

                  <div className="detail-item">
                    <span>Requester Name</span>
                    <strong>
                      {request.requesterName ||
                        request.requester?.name ||
                        "Not available"}
                    </strong>
                  </div>

                  <div className="detail-item full-width">
                    <span>Full Address</span>
                    <strong>{request.fullAddress}</strong>
                  </div>

                  <div className="detail-item full-width">
                    <span>Request Message</span>
                    <p>{request.requestMessage}</p>
                  </div>
                </div>

                {request.status === "inprogress" && request.donor && (
                  <div className="donor-information">
                    <h3>Donor Information</h3>
                    <p>
                      Name: {request.donor.name || "Not available"}
                    </p>
                    <p>
                      Email: {request.donor.email || "Not available"}
                    </p>
                  </div>
                )}

                {canDonate ? (
                  <button
                    className="donate-btn"
                    onClick={() => setConfirmOpen(true)}
                  >
                    ♥ Donate Now
                  </button>
                ) : request.status === "inprogress" ? (
                  <div className="details-notice">
                    A donor has already accepted this request.
                  </div>
                ) : request.status === "done" ? (
                  <div className="details-notice success-notice">
                    This donation request has been completed.
                  </div>
                ) : request.status === "canceled" ? (
                  <div className="details-notice">
                    This donation request has been canceled.
                  </div>
                ) : isOwnRequest ? (
                  <div className="details-notice">
                    You cannot donate to your own request.
                  </div>
                ) : user?.role !== "donor" ? (
                  <div className="details-notice">
                    Only registered donors can accept donation requests.
                  </div>
                ) : null}
              </section>
            </>
          ) : null}
        </div>
      </main>

      {confirmOpen && (
        <div
          className="modal-overlay"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setConfirmOpen(false)}
            >
              ×
            </button>

            <div className="confirm-icon">♥</div>

            <h2>Confirm Your Donation?</h2>

            <p>
              Are you sure you want to donate blood for{" "}
              <strong>{request?.recipientName}</strong>?
            </p>

            <div className="confirm-info">
              <span>Blood Group</span>
              <strong>{request?.bloodGroup}</strong>

              <span>Donation Date</span>
              <strong>{formatDate(request?.donationDate)}</strong>
            </div>

            <div className="confirm-actions">
              <button
                className="cancel-btn"
                onClick={() => setConfirmOpen(false)}
                disabled={donating}
              >
                Cancel
              </button>

              <button
                className="confirm-btn"
                onClick={handleDonate}
                disabled={donating}
              >
                {donating ? "Confirming..." : "Yes, I Will Donate"}
              </button>
            </div>
          </div>
        </div>
      )}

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
        .details-page {
          min-height: 75vh;
          padding: 55px 20px 85px;
          background: #f8fafc;
          color: #172033;
        }

        .details-container {
          max-width: 1050px;
          margin: auto;
        }

        .back-btn {
          margin-bottom: 30px;
          padding: 10px 0;
          border: 0;
          background: transparent;
          color: #c52642;
          font-weight: 700;
          cursor: pointer;
        }

        .details-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          margin-bottom: 30px;
          padding: 35px;
          border-radius: 20px;
          background: linear-gradient(120deg, #8d1027, #d3314d);
          color: white;
        }

        .details-kicker {
          color: #c52642;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }

        .details-header .details-kicker {
          color: #ffd5dc;
        }

        .details-header h1 {
          margin: 13px 0 10px;
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 800;
        }

        .details-header p {
          color: #ffe3e7;
          font-size: 14px;
          line-height: 1.7;
        }

        .blood-circle {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 120px;
          height: 120px;
          flex-shrink: 0;
          border: 1px solid rgba(255,255,255,.5);
          border-radius: 50%;
          background: rgba(255,255,255,.12);
        }

        .blood-circle span {
          font-size: 30px;
          font-weight: 800;
        }

        .blood-circle small {
          margin-top: 5px;
          font-size: 10px;
        }

        .details-card {
          padding: 35px;
          border: 1px solid #edf0f4;
          border-radius: 20px;
          background: white;
          box-shadow: 0 10px 35px rgba(20,30,50,.04);
        }

        .details-card-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding-bottom: 25px;
          border-bottom: 1px solid #edf0f4;
        }

        .details-card-heading h2 {
          margin-top: 8px;
          font-size: 25px;
          font-weight: 800;
        }

        .status-badge {
          padding: 9px 14px;
          border-radius: 30px;
          background: #fff4df;
          color: #a66b13;
          font-size: 12px;
          font-weight: 800;
          text-transform: capitalize;
        }

        .status-badge.inprogress {
          background: #e8f3ff;
          color: #2465a3;
        }

        .status-badge.done {
          background: #e5f8ed;
          color: #16834b;
        }

        .status-badge.canceled {
          background: #fff0f0;
          color: #c52642;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
          padding: 30px 0;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item span {
          color: #8992a1;
          font-size: 12px;
        }

        .detail-item strong {
          color: #253047;
          font-size: 14px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .detail-item p {
          color: #566176;
          font-size: 14px;
          line-height: 1.8;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .donor-information {
          padding: 20px;
          border-radius: 12px;
          background: #edf6ff;
        }

        .donor-information h3 {
          margin-bottom: 12px;
          font-size: 16px;
        }

        .donor-information p {
          margin-top: 7px;
          color: #52657b;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .donate-btn {
          width: 100%;
          margin-top: 10px;
          padding: 16px;
          border: 0;
          border-radius: 11px;
          background: #c52642;
          color: white;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .donate-btn:hover {
          background: #a91d37;
          transform: translateY(-2px);
        }

        .details-notice {
          margin-top: 15px;
          padding: 16px;
          border-radius: 10px;
          background: #fff4df;
          color: #8a5a12;
          font-size: 13px;
          line-height: 1.6;
          text-align: center;
        }

        .success-notice {
          background: #e5f8ed;
          color: #16834b;
        }

        .details-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          min-height: 300px;
          padding: 30px;
          border-radius: 15px;
          background: white;
          text-align: center;
        }

        .details-state p {
          color: #758094;
          font-size: 14px;
        }

        .details-state button {
          padding: 11px 20px;
          border: 0;
          border-radius: 8px;
          background: #c52642;
          color: white;
          cursor: pointer;
        }

        .loader {
          width: 35px;
          height: 35px;
          border: 4px solid #f3dce1;
          border-top-color: #c52642;
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(12,18,32,.65);
          backdrop-filter: blur(5px);
        }

        .confirm-modal {
          position: relative;
          width: 100%;
          max-width: 430px;
          padding: 35px;
          border-radius: 20px;
          background: white;
          text-align: center;
          box-shadow: 0 20px 70px rgba(0,0,0,.2);
        }

        .modal-close {
          position: absolute;
          top: 14px;
          right: 17px;
          border: 0;
          background: transparent;
          color: #687386;
          font-size: 27px;
          cursor: pointer;
        }

        .confirm-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 65px;
          height: 65px;
          margin: auto;
          border-radius: 50%;
          background: #fff0f2;
          color: #c52642;
          font-size: 34px;
        }

        .confirm-modal h2 {
          margin-top: 20px;
          font-size: 22px;
          font-weight: 800;
        }

        .confirm-modal > p {
          margin-top: 10px;
          color: #758094;
          font-size: 13px;
          line-height: 1.7;
        }

        .confirm-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin: 23px 0;
          padding: 16px;
          border-radius: 12px;
          background: #f8fafc;
          text-align: left;
        }

        .confirm-info span {
          color: #8992a1;
          font-size: 12px;
        }

        .confirm-info strong {
          font-size: 12px;
          text-align: right;
        }

        .confirm-actions {
          display: flex;
          gap: 10px;
        }

        .confirm-actions button {
          flex: 1;
          padding: 13px 8px;
          border: 0;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .cancel-btn {
          background: #edf0f4;
          color: #465166;
        }

        .confirm-btn {
          background: #c52642;
          color: white;
        }

        .confirm-actions button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media (max-width: 600px) {
          .details-page {
            padding: 35px 14px 60px;
          }

          .details-header {
            padding: 25px 20px;
          }

          .blood-circle {
            width: 85px;
            height: 85px;
          }

          .blood-circle span {
            font-size: 23px;
          }

          .details-card {
            padding: 23px 18px;
          }

          .details-grid {
            gap: 22px 12px;
          }

          .detail-item strong {
            font-size: 12px;
          }

          .confirm-modal {
            padding: 30px 20px;
          }
        }

        @media (max-width: 380px) {
          .blood-circle {
            display: none;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .full-width {
            grid-column: auto;
          }

          .confirm-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
}
