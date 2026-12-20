
"use client";

import { useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import geoData from "../../data/bd-geocode.json";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const inputStyle = {
  width: "100%",
  padding: "14px 15px",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  background: "#fff",
  color: "#222",
  fontSize: "14px",
  outline: "none",
};

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);

  const divisions = useMemo(
    () => Object.keys(geoData.divisions || {}).sort(),
    []
  );

  const districts = useMemo(() => {
    if (!division) return [];

    const selectedDivision = geoData.divisions[division];

    return Object.keys(selectedDivision?.districts || {}).sort();
  }, [division]);

  const upazilas = useMemo(() => {
    if (!division || !district) return [];

    const selectedDistrict =
      geoData.divisions[division]?.districts?.[district];

    return Object.keys(selectedDistrict?.upazilas || {}).sort();
  }, [division, district]);

  const clearPreviousResults = () => {
    setDonors([]);
    setSearched(false);
    setError("");
    setSelectedDonor(null);
  };

  const fetchDonors = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");
      setDonors([]);

      const params = new URLSearchParams();

      if (filters.bloodGroup) {
        params.set("bloodGroup", filters.bloodGroup);
      }

      if (filters.district) {
        params.set("district", filters.district);
      }

      if (filters.upazila) {
        params.set("upazila", filters.upazila);
      }

      const response = await fetch(
        `${API_URL}/donors?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load donors.");
      }

      setDonors(data.donors || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    setSearched(true);

    await fetchDonors({
      bloodGroup,
      district,
      upazila,
    });
  };

  const handleDivisionChange = (value) => {
    setDivision(value);
    setDistrict("");
    setUpazila("");
    clearPreviousResults();
  };

  const handleDistrictChange = (value) => {
    setDistrict(value);
    setUpazila("");
    clearPreviousResults();
  };

  const handleReset = () => {
    setBloodGroup("");
    setDivision("");
    setDistrict("");
    setUpazila("");

    setDonors([]);
    setLoading(false);
    setError("");
    setSearched(false);
    setSelectedDonor(null);
  };

  return (
    <>
      <Navbar />

      <main className="search-page">
        <section className="search-hero">
          <div className="hero-content">
            <span className="eyebrow">❤️ EVERY DROP COUNTS</span>
            <h1>Find Blood Donors</h1>
            <p>
              Find a nearby blood donor and help someone get the blood
              they need. Your search can save a life.
            </p>
          </div>
        </section>

        <section className="search-container">
          <div className="filter-card">
            <div className="filter-heading">
              <div>
                <span className="section-label">DONOR DIRECTORY</span>
                <h2>Search Donors</h2>
                <p>Choose your required blood group and location.</p>
              </div>

              <span className="filter-icon">⌕</span>
            </div>

            <form onSubmit={handleSearch}>
              <div className="filter-grid">
                <label>
                  <span>Blood Group</span>

                  <select
                    style={inputStyle}
                    value={bloodGroup}
                    onChange={(e) => {
                      setBloodGroup(e.target.value);
                      clearPreviousResults();
                    }}
                  >
                    <option value="">All Blood Groups</option>

                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Division</span>

                  <select
                    style={inputStyle}
                    value={division}
                    onChange={(e) =>
                      handleDivisionChange(e.target.value)
                    }
                  >
                    <option value="">Select Division</option>

                    {divisions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>District</span>

                  <select
                    style={inputStyle}
                    value={district}
                    disabled={!division}
                    onChange={(e) =>
                      handleDistrictChange(e.target.value)
                    }
                  >
                    <option value="">
                      {division
                        ? "Select District"
                        : "Select Division First"}
                    </option>

                    {districts.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Upazila</span>

                  <select
                    style={inputStyle}
                    value={upazila}
                    disabled={!district}
                    onChange={(e) => {
                      setUpazila(e.target.value);
                      clearPreviousResults();
                    }}
                  >
                    <option value="">
                      {district
                        ? "Select Upazila"
                        : "Select District First"}
                    </option>

                    {upazilas.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="filter-actions">
                <button
                  type="button"
                  className="reset-btn"
                  onClick={handleReset}
                >
                  Reset Filters
                </button>

                <button
                  type="submit"
                  className="search-btn"
                  disabled={loading}
                >
                  <span>⌕</span>
                  {loading ? "Searching..." : "Search Donors"}
                </button>
              </div>
            </form>
          </div>

          {searched && (
            <div className="results-heading">
              <div>
                <span className="section-label">AVAILABLE DONORS</span>
                <h2>Donors Near You</h2>
              </div>

              {!loading && (
                <span className="result-count">
                  {donors.length} Donors Found
                </span>
              )}
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <div className="state-message">
              <div className="loader" />
              <p>Finding available donors...</p>
            </div>
          ) : searched && donors.length > 0 ? (
            <div className="donor-grid">
              {donors.map((donor) => (
                <article className="donor-card" key={donor._id}>
                  <div className="donor-top">
                    <img
                      src={donor.avatar || "/images/default-avatar.png"}
                      alt={donor.name || "Blood donor"}
                      className="donor-avatar"
                    />

                    <span className="available-badge">
                      <span /> Available
                    </span>
                  </div>

                  <h3>{donor.name}</h3>

                  <div className="blood-badge">
                    {donor.bloodGroup}
                  </div>

                  <div className="location">
                    <span>⌖</span>

                    <div>
                      <strong>{donor.upazila || "Not provided"}</strong>
                      <p>
                        {donor.district || "Not provided"}, Bangladesh
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="view-details-btn"
                    onClick={() => setSelectedDonor(donor)}
                  >
                    View Details <span>→</span>
                  </button>

                  <div className="donor-footer">
                    <span>Blood Donor</span>
                    <span className="heart">♥</span>
                  </div>
                </article>
              ))}
            </div>
          ) : searched && !error ? (
            <div className="empty-state">
              <div className="empty-icon">♡</div>

              <h3>No Donors Found</h3>

              <p>
                No active donors match your selected filters.
                Try another blood group or location.
              </p>

              <button onClick={handleReset}>
                Reset Search
              </button>
            </div>
          ) : !searched ? (
            <div className="empty-state initial-state">
              <div className="empty-icon">⌕</div>

              <h3>Find Your Blood Donor</h3>

              <p>
                Select a blood group and location above, then click
                Search Donors to find available blood donors.
              </p>
            </div>
          ) : null}
        </section>
      </main>

      {selectedDonor && (
        <div
          className="details-overlay"
          onClick={() => setSelectedDonor(null)}
        >
          <div
            className="details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="donor-details-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedDonor(null)}
              aria-label="Close donor details"
            >
              ×
            </button>

            <div className="modal-header">
              <img
                src={
                  selectedDonor.avatar ||
                  "/images/default-avatar.png"
                }
                alt={selectedDonor.name || "Blood donor"}
                className="modal-avatar"
              />

              <span className="available-badge">
                <span /> Available
              </span>

              <h2 id="donor-details-title">
                {selectedDonor.name || "Blood Donor"}
              </h2>

              <div className="modal-blood">
                {selectedDonor.bloodGroup || "N/A"}
              </div>

              <p>Blood Donor · BloodBondhu Community</p>
            </div>

            <div className="modal-information">
              <h3>Donor Information</h3>

              <div className="information-row">
                <span>Blood Group</span>
                <strong>
                  {selectedDonor.bloodGroup || "Not provided"}
                </strong>
              </div>

              <div className="information-row">
                <span>District</span>
                <strong>
                  {selectedDonor.district || "Not provided"}
                </strong>
              </div>

              <div className="information-row">
                <span>Upazila</span>
                <strong>
                  {selectedDonor.upazila || "Not provided"}
                </strong>
              </div>

              <div className="information-row">
                <span>Availability</span>
                <strong className="available-text">Available</strong>
              </div>
            </div>

            <button
              type="button"
              className="modal-done-btn"
              onClick={() => setSelectedDonor(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      <Footer />

      <style jsx>{`
        .search-page {
          min-height: 70vh;
          background: #fafafa;
          color: #202020;
          padding-bottom: 75px;
        }

        .search-hero {
          padding: 75px 20px 105px;
          text-align: center;
          background: linear-gradient(120deg, #8f1531, #c92345 55%, #e54b63);
          color: white;
        }

        .hero-content {
          max-width: 720px;
          margin: auto;
        }

        .eyebrow,
        .section-label {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .eyebrow {
          color: #ffe1e7;
        }

        .search-hero h1 {
          font-size: clamp(34px, 5vw, 52px);
          margin: 15px 0;
          font-weight: 850;
        }

        .search-hero p {
          max-width: 580px;
          margin: auto;
          line-height: 1.8;
          color: #ffe9ed;
          font-size: 15px;
        }

        .search-container {
          max-width: 1120px;
          margin: -55px auto 0;
          padding: 0 20px;
          position: relative;
        }

        .filter-card {
          padding: 30px;
          border-radius: 18px;
          background: white;
          box-shadow: 0 15px 50px rgba(0,0,0,.09);
        }

        .filter-heading,
        .results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .section-label {
          color: #c92345;
        }

        .filter-heading h2,
        .results-heading h2 {
          font-size: 25px;
          font-weight: 800;
          margin: 7px 0;
        }

        .filter-heading p {
          color: #777;
          font-size: 13px;
          margin-bottom: 23px;
        }

        .filter-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #fff0f3;
          color: #c92345;
          font-size: 30px;
        }

        .filter-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .filter-grid label > span {
          display: block;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 9px;
        }

        .filter-grid select:disabled {
          background: #f3f4f6;
          color: #999;
          cursor: not-allowed;
        }

        .filter-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 22px;
        }

        .filter-actions button,
        .empty-state button {
          padding: 13px 22px;
          border-radius: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .filter-actions button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .reset-btn {
          border: 1px solid #ddd;
          background: white;
          color: #555;
        }

        .search-btn,
        .empty-state button {
          border: none;
          background: #c92345;
          color: white;
        }

        .search-btn span {
          font-size: 18px;
          margin-right: 7px;
        }

        .results-heading {
          margin: 48px 0 23px;
        }

        .result-count {
          background: #fff0f3;
          color: #bd2343;
          padding: 9px 14px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 750;
        }

        .donor-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .donor-card {
          padding: 23px;
          border-radius: 16px;
          background: white;
          border: 1px solid #eee;
          box-shadow: 0 5px 20px rgba(0,0,0,.035);
          transition: transform .2s, box-shadow .2s;
        }

        .donor-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 30px rgba(0,0,0,.09);
        }

        .donor-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 17px;
          gap: 8px;
        }

        .donor-avatar {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #ffe1e7;
        }

        .available-badge {
          color: #16834a;
          background: #e9f8ef;
          padding: 7px 10px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
        }

        .available-badge span {
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #20a45b;
          margin-right: 5px;
        }

        .donor-card h3 {
          font-size: 19px;
          font-weight: 800;
          margin-bottom: 10px;
        }

        .blood-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 52px;
          padding: 8px 13px;
          border-radius: 9px;
          background: #fff0f3;
          color: #c92345;
          font-weight: 850;
          font-size: 16px;
        }

        .location {
          display: flex;
          gap: 11px;
          align-items: center;
          margin-top: 22px;
          color: #c92345;
        }

        .location > span {
          font-size: 24px;
        }

        .location strong {
          color: #333;
          font-size: 13px;
        }

        .location p {
          margin-top: 4px;
          color: #888;
          font-size: 12px;
        }

        .view-details-btn {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          padding: 12px 15px;
          margin-top: 20px;
          border: 1px solid #c92345;
          border-radius: 9px;
          background: #fff0f3;
          color: #c92345;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .view-details-btn:hover {
          background: #c92345;
          color: white;
        }

        .view-details-btn span {
          font-size: 17px;
        }

        .donor-footer {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #eee;
          padding-top: 14px;
          margin-top: 20px;
          color: #999;
          font-size: 12px;
        }

        .heart {
          color: #c92345;
          font-size: 17px;
        }

        .state-message,
        .empty-state {
          text-align: center;
          background: white;
          padding: 55px 20px;
          border-radius: 16px;
          color: #777;
        }

        .initial-state {
          margin-top: 25px;
          border: 1px dashed #e7c4cc;
          background: #fff;
        }

        .loader {
          width: 35px;
          height: 35px;
          margin: 0 auto 15px;
          border: 3px solid #f5d6dd;
          border-top-color: #c92345;
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-icon {
          font-size: 50px;
          color: #d9a0ac;
        }

        .empty-state h3 {
          color: #292929;
          font-size: 22px;
          margin: 12px 0 8px;
        }

        .empty-state p {
          max-width: 450px;
          margin: 0 auto 20px;
          line-height: 1.7;
          font-size: 13px;
        }

        .error-message {
          padding: 15px;
          background: #fff0f0;
          color: #c92345;
          border-radius: 10px;
          margin: 15px 0;
        }

        .details-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: rgba(15, 15, 20, .65);
          backdrop-filter: blur(5px);
          overflow-y: auto;
        }

        .details-modal {
          width: 100%;
          max-width: 450px;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          padding: 30px;
          border-radius: 20px;
          background: white;
          box-shadow: 0 20px 70px rgba(0,0,0,.25);
          animation: modalAppear .2s ease;
        }

        @keyframes modalAppear {
          from {
            opacity: 0;
            transform: translateY(12px) scale(.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .modal-close {
          position: absolute;
          top: 13px;
          right: 16px;
          width: 35px;
          height: 35px;
          border: none;
          border-radius: 50%;
          background: #f5f5f5;
          color: #555;
          font-size: 25px;
          cursor: pointer;
        }

        .modal-close:hover {
          background: #ffe5eb;
          color: #c92345;
        }

        .modal-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 12px 0 24px;
          border-bottom: 1px solid #eee;
        }

        .modal-avatar {
          width: 95px;
          height: 95px;
          object-fit: cover;
          border-radius: 50%;
          border: 4px solid #ffe1e7;
          margin-bottom: 15px;
        }

        .modal-header h2 {
          margin: 13px 0 9px;
          color: #252525;
          font-size: 23px;
          font-weight: 850;
        }

        .modal-blood {
          padding: 9px 17px;
          border-radius: 10px;
          background: #fff0f3;
          color: #c92345;
          font-size: 19px;
          font-weight: 850;
        }

        .modal-header p {
          margin-top: 12px;
          color: #888;
          font-size: 12px;
        }

        .modal-information {
          padding-top: 22px;
        }

        .modal-information h3 {
          margin-bottom: 15px;
          color: #333;
          font-size: 16px;
          font-weight: 800;
        }

        .information-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 13px 0;
          border-bottom: 1px solid #f0f0f0;
          font-size: 13px;
        }

        .information-row span {
          color: #888;
        }

        .information-row strong {
          color: #333;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .information-row .available-text {
          color: #16834a;
        }

        .modal-done-btn {
          width: 100%;
          margin-top: 22px;
          padding: 13px;
          border: none;
          border-radius: 10px;
          background: #c92345;
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
        }

        .modal-done-btn:hover {
          background: #a91d39;
        }

        @media (max-width: 900px) {
          .filter-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 760px) {
          .search-hero {
            padding: 55px 18px 90px;
          }

          .filter-card {
            padding: 20px;
          }

          .filter-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .filter-actions {
            flex-direction: column-reverse;
          }

          .filter-actions button {
            width: 100%;
          }

          .donor-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .donor-card {
            padding: 15px;
            min-width: 0;
          }

          .donor-card h3 {
            font-size: 15px;
            overflow-wrap: anywhere;
          }

          .donor-avatar {
            width: 52px;
            height: 52px;
          }

          .available-badge {
            font-size: 9px;
            padding: 6px;
          }

          .results-heading {
            align-items: flex-start;
          }

          .results-heading h2 {
            font-size: 21px;
          }

          .result-count {
            font-size: 10px;
            padding: 7px 9px;
          }

          .details-modal {
            padding: 24px 20px;
          }
        }

        @media (max-width: 380px) {
          .donor-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
