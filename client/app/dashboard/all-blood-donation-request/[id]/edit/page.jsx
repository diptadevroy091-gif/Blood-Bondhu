
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "../../../../components/Navbar";
import Footer from "../../../../components/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const DISTRICT_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILA_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const initialForm = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid #e1e5eb",
  borderRadius: "9px",
  background: "#fff",
  color: "#252a34",
  outline: "none",
  fontSize: "14px",
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontSize: "13px",
  fontWeight: "600",
  color: "#414957",
};

function getTableData(json, tableName) {
  return (
    json.find(
      (item) => item.type === "table" && item.name === tableName
    )?.data || []
  );
}

export default function EditDonationRequest() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [user, setUser] = useState(null);

  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [locationError, setLocationError] = useState("");

  // Load Bangladesh District and Upazila data
  useEffect(() => {
    let isMounted = true;

    async function loadLocations() {
      try {
        setLoadingLocations(true);
        setLocationError("");

        const [districtResponse, upazilaResponse] = await Promise.all([
          fetch(DISTRICT_URL),
          fetch(UPAZILA_URL),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Location data could not be loaded.");
        }

        const districtJson = await districtResponse.json();
        const upazilaJson = await upazilaResponse.json();

        if (!isMounted) return;

        setDistricts(getTableData(districtJson, "districts"));
        setUpazilas(getTableData(upazilaJson, "upazilas"));
      } catch {
        if (isMounted) {
          setLocationError(
            "District and Upazila data could not be loaded. Please refresh."
          );
        }
      } finally {
        if (isMounted) {
          setLoadingLocations(false);
        }
      }
    }

    loadLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load donation request
  useEffect(() => {
    const loadRequest = async () => {
      try {
        const token = localStorage.getItem("bloodbondhu-token");
        const savedUser = JSON.parse(
          localStorage.getItem("bloodbondhu-user") || "null"
        );

        if (!token || !savedUser) {
          router.replace("/");
          return;
        }

        if (savedUser.role !== "admin") {
          router.replace("/dashboard/all-blood-donation-request");
          return;
        }

        setUser(savedUser);

        const response = await fetch(
          `${API_URL}/admin/donation-requests`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load donation requests."
          );
        }

        const request = data.requests?.find(
          (item) => item._id === id
        );

        if (!request) {
          throw new Error("Donation request not found.");
        }

        setForm({
          recipientName: request.recipientName || "",
          recipientDistrict: request.recipientDistrict || "",
          recipientUpazila: request.recipientUpazila || "",
          hospitalName: request.hospitalName || "",
          fullAddress: request.fullAddress || "",
          bloodGroup: request.bloodGroup || "",
          donationDate: request.donationDate
            ? new Date(request.donationDate).toISOString().slice(0, 10)
            : "",
          donationTime: request.donationTime || "",
          requestMessage: request.requestMessage || "",
        });
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (id) loadRequest();
  }, [id, router]);

  // Find selected district by its saved name
  const selectedDistrict = districts.find(
    (district) =>
      district.name?.toLowerCase() ===
      form.recipientDistrict.trim().toLowerCase()
  );

  // Show only Upazilas belonging to selected District
  const filteredUpazilas = upazilas.filter(
    (upazila) =>
      selectedDistrict &&
      String(upazila.district_id) === String(selectedDistrict.id)
  );

  // Find selected Upazila by its saved name
  const selectedUpazila = filteredUpazilas.find(
    (upazila) =>
      upazila.name?.toLowerCase() ===
      form.recipientUpazila.trim().toLowerCase()
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // District change resets Upazila
  const handleDistrictChange = (e) => {
    const districtId = e.target.value;

    const district = districts.find(
      (item) => String(item.id) === districtId
    );

    setForm((previous) => ({
      ...previous,
      recipientDistrict: district?.name || "",
      recipientUpazila: "",
    }));
  };

  const handleUpazilaChange = (e) => {
    const upazila = filteredUpazilas.find(
      (item) => String(item.id) === e.target.value
    );

    setForm((previous) => ({
      ...previous,
      recipientUpazila: upazila?.name || "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const token = localStorage.getItem("bloodbondhu-token");

    if (!token) {
      router.replace("/");
      return;
    }

    if (!form.recipientDistrict || !form.recipientUpazila) {
      setError("Please select Recipient District and Upazila.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/donation-requests/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update donation request."
        );
      }

      setSuccess("Donation request updated successfully!");

      setTimeout(() => {
        router.push("/dashboard/all-blood-donation-request");
      }, 1200);
    } catch (err) {
      setError(err.message || "Failed to update donation request.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />

      <main
        style={{
          minHeight: "75vh",
          background: "#f7f8fa",
          padding: "35px 16px 55px",
          color: "#252a34",
        }}
      >
        <div style={{ maxWidth: "1250px", margin: "0 auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "250px minmax(0, 1fr)",
              gap: "24px",
              alignItems: "start",
            }}
          >
            {/* Dashboard Sidebar */}
            <aside
              style={{
                background: "#fff",
                border: "1px solid #edf0f3",
                borderRadius: "14px",
                padding: "22px 16px",
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  paddingBottom: "20px",
                  borderBottom: "1px solid #edf0f3",
                }}
              >
                <div
                  style={{
                    width: "54px",
                    height: "54px",
                    borderRadius: "50%",
                    background: "#c92345",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 10px",
                    fontSize: "21px",
                    fontWeight: "700",
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <h3 style={{ fontSize: "15px", fontWeight: "700" }}>
                  {user?.name || "Admin"}
                </h3>

                <p
                  style={{
                    fontSize: "12px",
                    color: "#89919d",
                    marginTop: "4px",
                  }}
                >
                  Administrator
                </p>
              </div>

              <nav
                style={{
                  display: "grid",
                  gap: "7px",
                  marginTop: "18px",
                }}
              >
                {[
                  ["Overview", "/dashboard"],
                  ["My Donation Requests", "/dashboard/my-donation-requests"],
                  ["Create Donation Request", "/dashboard/create-donation-request"],
                  ["All Donation Requests", "/dashboard/all-blood-donation-request"],
                  ["All Users", "/dashboard/all-users"],
                  ["My Profile", "/dashboard/profile"],
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    style={{
                      display: "block",
                      padding: "11px 12px",
                      borderRadius: "8px",
                      textDecoration: "none",
                      color:
                        label === "All Donation Requests"
                          ? "#c92345"
                          : "#596170",
                      background:
                        label === "All Donation Requests"
                          ? "#fff0f2"
                          : "transparent",
                      fontSize: "13px",
                      fontWeight:
                        label === "All Donation Requests" ? "700" : "500",
                    }}
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </aside>

            {/* Edit Form */}
            <section
              style={{
                background: "#fff",
                border: "1px solid #edf0f3",
                borderRadius: "14px",
                padding: "25px",
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "24px",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "#c92345",
                      fontSize: "12px",
                      fontWeight: "700",
                      marginBottom: "6px",
                    }}
                  >
                    ADMIN MANAGEMENT
                  </p>

                  <h1 style={{ fontSize: "23px", fontWeight: "800" }}>
                    Edit Donation Request
                  </h1>

                  <p
                    style={{
                      color: "#89919d",
                      fontSize: "13px",
                      marginTop: "6px",
                    }}
                  >
                    Update the donation request information.
                  </p>
                </div>

                <Link
                  href="/dashboard/all-blood-donation-request"
                  style={{
                    textDecoration: "none",
                    padding: "10px 15px",
                    border: "1px solid #e1e5eb",
                    borderRadius: "8px",
                    color: "#505967",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  ← Back to Requests
                </Link>
              </div>

              {loading ? (
                <p
                  style={{
                    padding: "35px 0",
                    textAlign: "center",
                    color: "#777",
                  }}
                >
                  Loading donation request...
                </p>
              ) : error && !form.recipientName ? (
                <div
                  style={{
                    padding: "15px",
                    background: "#fff0f0",
                    color: "#c62828",
                    borderRadius: "9px",
                    fontSize: "14px",
                  }}
                >
                  {error}
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {error && (
                    <div
                      style={{
                        background: "#fff0f0",
                        color: "#c62828",
                        padding: "12px",
                        borderRadius: "8px",
                        marginBottom: "18px",
                        fontSize: "13px",
                      }}
                    >
                      {error}
                    </div>
                  )}

                  {success && (
                    <div
                      style={{
                        background: "#eaf8ef",
                        color: "#168344",
                        padding: "12px",
                        borderRadius: "8px",
                        marginBottom: "18px",
                        fontSize: "13px",
                      }}
                    >
                      {success}
                    </div>
                  )}

                  {locationError && (
                    <div
                      style={{
                        background: "#fff7e8",
                        color: "#9a6500",
                        padding: "12px",
                        borderRadius: "8px",
                        marginBottom: "18px",
                        fontSize: "13px",
                      }}
                    >
                      {locationError}
                    </div>
                  )}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      gap: "18px",
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Recipient Name</label>
                      <input
                        name="recipientName"
                        value={form.recipientName}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Blood Group</label>
                      <select
                        name="bloodGroup"
                        value={form.bloodGroup}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                      >
                        <option value="">Select Blood Group</option>
                        {bloodGroups.map((group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* District Dropdown */}
                    <div>
                      <label style={labelStyle}>Recipient District</label>
                      <select
                        value={selectedDistrict ? String(selectedDistrict.id) : ""}
                        onChange={handleDistrictChange}
                        required
                        disabled={loadingLocations || districts.length === 0}
                        style={inputStyle}
                      >
                        <option value="">
                          {loadingLocations
                            ? "Loading districts..."
                            : "Select District"}
                        </option>

                        {form.recipientDistrict && !selectedDistrict && (
                          <option value="" disabled>
                            {form.recipientDistrict}
                          </option>
                        )}

                        {districts.map((district) => (
                          <option key={district.id} value={district.id}>
                            {district.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Upazila Dropdown */}
                    <div>
                      <label style={labelStyle}>Recipient Upazila</label>
                      <select
                        value={selectedUpazila ? String(selectedUpazila.id) : ""}
                        onChange={handleUpazilaChange}
                        required
                        disabled={
                          loadingLocations ||
                          !selectedDistrict ||
                          filteredUpazilas.length === 0
                        }
                        style={inputStyle}
                      >
                        <option value="">
                          {!selectedDistrict
                            ? "Select District First"
                            : "Select Upazila"}
                        </option>

                        {form.recipientUpazila && !selectedUpazila && (
                          <option value="" disabled>
                            {form.recipientUpazila}
                          </option>
                        )}

                        {filteredUpazilas.map((upazila) => (
                          <option key={upazila.id} value={upazila.id}>
                            {upazila.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>Hospital Name</label>
                      <input
                        name="hospitalName"
                        value={form.hospitalName}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Full Address</label>
                      <input
                        name="fullAddress"
                        value={form.fullAddress}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Donation Date</label>
                      <input
                        type="date"
                        name="donationDate"
                        value={form.donationDate}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Donation Time</label>
                      <input
                        type="time"
                        name="donationTime"
                        value={form.donationTime}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                      />
                    </div>

                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={labelStyle}>Request Message</label>
                      <textarea
                        name="requestMessage"
                        value={form.requestMessage}
                        onChange={handleChange}
                        required
                        rows={5}
                        style={{
                          ...inputStyle,
                          resize: "vertical",
                          fontFamily: "inherit",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "12px",
                      marginTop: "25px",
                      flexWrap: "wrap",
                    }}
                  >
                    <Link
                      href="/dashboard/all-blood-donation-request"
                      style={{
                        padding: "12px 20px",
                        border: "1px solid #e1e5eb",
                        borderRadius: "8px",
                        textDecoration: "none",
                        color: "#596170",
                        fontSize: "13px",
                        fontWeight: "600",
                      }}
                    >
                      Cancel
                    </Link>

                    <button
                      type="submit"
                      disabled={saving || loadingLocations}
                      style={{
                        padding: "12px 23px",
                        border: "none",
                        borderRadius: "8px",
                        background:
                          saving || loadingLocations ? "#d88b9a" : "#c92345",
                        color: "#fff",
                        fontSize: "13px",
                        fontWeight: "700",
                        cursor:
                          saving || loadingLocations
                            ? "not-allowed"
                            : "pointer",
                      }}
                    >
                      {saving ? "Updating..." : "Update Donation Request"}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        @media (max-width: 760px) {
          main > div > div {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 520px) {
          form > div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}
