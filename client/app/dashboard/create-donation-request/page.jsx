
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "../../components/Navbar";
import AuthModal from "../../components/AuthModal";
import Footer from "../../components/Footer";
import Toast from "../../components/Toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const DISTRICT_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILA_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

export default function CreateDonationRequestPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);

  const [loadingLocations, setLoadingLocations] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("login");
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    const token = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (!token || !savedUser) {
      setModalMode("login");
      setModalOpen(true);
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch {
      localStorage.removeItem("bloodbondhu-user");
      localStorage.removeItem("bloodbondhu-token");
      setModalOpen(true);
    }
  }, []);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const [districtResponse, upazilaResponse] = await Promise.all([
          fetch(DISTRICT_URL),
          fetch(UPAZILA_URL),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Location data could not be loaded.");
        }

        const districtPayload = await districtResponse.json();
        const upazilaPayload = await upazilaResponse.json();

        // Dataset-এর table-এর ভিতর থেকে আসল data array নেওয়া হচ্ছে।
        const districtTable = districtPayload.find(
          (item) =>
            item.type === "table" && item.name === "districts"
        );

        const upazilaTable = upazilaPayload.find(
          (item) =>
            item.type === "table" && item.name === "upazilas"
        );

        if (!districtTable?.data || !upazilaTable?.data) {
          throw new Error("Invalid Bangladesh location dataset.");
        }

        setDistricts(districtTable.data);
        setUpazilas(upazilaTable.data);
      } catch (error) {
        console.error("Location loading error:", error);
        showToast(
          "District and Upazila data could not be loaded.",
          "error"
        );
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchLocations();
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

  const handleAuthSuccess = (message, loggedInUser) => {
    const savedUser =
      loggedInUser ||
      JSON.parse(localStorage.getItem("bloodbondhu-user") || "null");

    setUser(savedUser);
    setModalOpen(false);
    showToast(message);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "recipientDistrict") {
      setForm((previous) => ({
        ...previous,
        recipientDistrict: value,
        recipientUpazila: "",
      }));
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const filteredUpazilas = upazilas.filter(
    (upazila) =>
      String(upazila.district_id) ===
      String(
        districts.find(
          (district) => district.name === form.recipientDistrict
        )?.id
      )
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("bloodbondhu-token");

    if (!token || !user) {
      openLogin();
      showToast("Please login before creating a request.", "error");
      return;
    }

    const selectedDate = new Date(`${form.donationDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      showToast("Please select today or a future date.", "error");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_URL}/donation-requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to create donation request."
        );
      }

      showToast("Donation request created successfully!");

      setForm({
        recipientName: "",
        recipientDistrict: "",
        recipientUpazila: "",
        hospitalName: "",
        fullAddress: "",
        bloodGroup: "",
        donationDate: "",
        donationTime: "",
        requestMessage: "",
      });

      setTimeout(() => {
        router.push("/dashboard");
      }, 1200);
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar
        onLogin={openLogin}
        onRegister={openRegister}
      />

      <main className="create-page">
        <div className="create-container">
          <div className="create-heading">
            <span className="create-kicker">
              <span /> BLOODBONDHU COMMUNITY
            </span>

            <h1>Create Donation Request</h1>

            <p>
              Fill in the information below to request a blood donation.
              Every request can help save a life.
            </p>
          </div>

          <form className="create-form" onSubmit={handleSubmit}>
            <div className="form-section-heading">
              <span className="section-number">01</span>
              <div>
                <h2>Requester Information</h2>
                <p>Your account information is automatically added.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>Requester Name</label>
                <input
                  value={user?.name || ""}
                  readOnly
                  placeholder="Login to load your name"
                />
              </div>

              <div className="field">
                <label>Requester Email</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  placeholder="Login to load your email"
                />
              </div>
            </div>

            <div className="form-divider" />

            <div className="form-section-heading">
              <span className="section-number">02</span>
              <div>
                <h2>Recipient Information</h2>
                <p>Provide information about the person who needs blood.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="field full-width">
                <label>
                  Recipient Name <span>*</span>
                </label>
                <input
                  name="recipientName"
                  value={form.recipientName}
                  onChange={handleChange}
                  placeholder="Enter recipient's full name"
                  required
                />
              </div>

              <div className="field">
                <label>
                  Recipient District <span>*</span>
                </label>
                <select
                  name="recipientDistrict"
                  value={form.recipientDistrict}
                  onChange={handleChange}
                  required
                  disabled={loadingLocations}
                >
                  <option value="">
                    {loadingLocations
                      ? "Loading districts..."
                      : "Select district"}
                  </option>

                  {districts.map((district) => (
                    <option key={district.id} value={district.name}>
                      {district.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>
                  Recipient Upazila <span>*</span>
                </label>
                <select
                  name="recipientUpazila"
                  value={form.recipientUpazila}
                  onChange={handleChange}
                  required
                  disabled={
                    !form.recipientDistrict || loadingLocations
                  }
                >
                  <option value="">
                    {!form.recipientDistrict
                      ? "Select district first"
                      : "Select upazila"}
                  </option>

                  {filteredUpazilas.map((upazila) => (
                    <option key={upazila.id} value={upazila.name}>
                      {upazila.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>
                  Hospital Name <span>*</span>
                </label>
                <input
                  name="hospitalName"
                  value={form.hospitalName}
                  onChange={handleChange}
                  placeholder="Enter hospital name"
                  required
                />
              </div>

              <div className="field">
                <label>
                  Full Address <span>*</span>
                </label>
                <input
                  name="fullAddress"
                  value={form.fullAddress}
                  onChange={handleChange}
                  placeholder="Hospital address / location"
                  required
                />
              </div>
            </div>

            <div className="form-divider" />

            <div className="form-section-heading">
              <span className="section-number">03</span>
              <div>
                <h2>Donation Information</h2>
                <p>Specify the required blood group and donation schedule.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="field">
                <label>
                  Blood Group <span>*</span>
                </label>
                <select
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select blood group</option>
                  {bloodGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>
                  Donation Date <span>*</span>
                </label>
                <input
                  type="date"
                  name="donationDate"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={form.donationDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field">
                <label>
                  Donation Time <span>*</span>
                </label>
                <input
                  type="time"
                  name="donationTime"
                  value={form.donationTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field full-width">
                <label>
                  Request Message <span>*</span>
                </label>
                <textarea
                  name="requestMessage"
                  value={form.requestMessage}
                  onChange={handleChange}
                  placeholder="Explain why blood is needed and provide additional information..."
                  rows={5}
                  required
                />
              </div>
            </div>

            <div className="form-note">
              <span>♥</span>
              <p>
                Your request will be published with{" "}
                <strong>Pending</strong> status after submission.
              </p>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => router.push("/dashboard")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="submit-button"
                disabled={submitting || !user || loadingLocations}
              >
                {submitting
                  ? "Submitting Request..."
                  : "Submit Donation Request →"}
              </button>
            </div>
          </form>
        </div>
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
        onClose={() => setToast(null)}
      />

      <style jsx>{`
        .create-page {
          min-height: 100vh;
          padding: 65px 20px 85px;
          background: #f8fafc;
          color: #172033;
        }

        .create-container {
          max-width: 950px;
          margin: auto;
        }

        .create-heading {
          margin-bottom: 35px;
          text-align: center;
        }

        .create-kicker {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #c52642;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .create-kicker span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #c52642;
        }

        .create-heading h1 {
          margin: 15px 0 10px;
          font-size: clamp(29px, 5vw, 42px);
          font-weight: 800;
          letter-spacing: -1.3px;
        }

        .create-heading p {
          max-width: 570px;
          margin: auto;
          color: #758094;
          font-size: 14px;
          line-height: 1.8;
        }

        .create-form {
          padding: 38px;
          border: 1px solid #edf0f4;
          border-radius: 20px;
          background: white;
          box-shadow: 0 12px 40px rgba(20,30,50,.045);
        }

        .form-section-heading {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .section-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 12px;
          background: #fff0f2;
          color: #c52642;
          font-size: 14px;
          font-weight: 800;
        }

        .form-section-heading h2 {
          font-size: 18px;
          font-weight: 800;
        }

        .form-section-heading p {
          margin-top: 5px;
          color: #8992a1;
          font-size: 12px;
          line-height: 1.6;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          min-width: 0;
        }

        .field label {
          color: #354056;
          font-size: 13px;
          font-weight: 700;
        }

        .field label span {
          color: #c52642;
        }

        .field input,
        .field select,
        .field textarea {
          width: 100%;
          min-width: 0;
          padding: 13px 14px;
          border: 1px solid #e3e7ed;
          border-radius: 10px;
          outline: none;
          background: white;
          color: #263248;
          font-family: inherit;
          font-size: 13px;
          transition: .2s;
        }

        .field input,
        .field select {
          min-height: 47px;
        }

        .field input:focus,
        .field select:focus,
        .field textarea:focus {
          border-color: #c52642;
          box-shadow: 0 0 0 3px rgba(197,38,66,.08);
        }

        .field input[readonly] {
          background: #f5f6f8;
          color: #697386;
        }

        .field select:disabled {
          background: #f5f6f8;
          color: #8992a1;
        }

        .field textarea {
          resize: vertical;
          line-height: 1.7;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .form-divider {
          height: 1px;
          margin: 35px 0;
          background: #edf0f4;
        }

        .form-note {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 30px;
          padding: 16px;
          border-radius: 11px;
          background: #fff4f5;
        }

        .form-note span {
          color: #c52642;
          font-size: 20px;
        }

        .form-note p {
          color: #75515a;
          font-size: 12px;
          line-height: 1.7;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 25px;
        }

        .form-actions button {
          padding: 14px 20px;
          border: 0;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }

        .cancel-button {
          background: #edf0f4;
          color: #536076;
        }

        .submit-button {
          background: #c52642;
          color: white;
        }

        .submit-button:hover {
          background: #a91d37;
        }

        .submit-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media (max-width: 650px) {
          .create-page {
            padding: 45px 14px 60px;
          }

          .create-form {
            padding: 25px 18px;
          }

          .form-grid {
            grid-template-columns: 1fr;
            gap: 19px;
          }

          .full-width {
            grid-column: auto;
          }

          .form-section-heading h2 {
            font-size: 16px;
          }

          .form-actions {
            flex-direction: column-reverse;
          }

          .form-actions button {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
