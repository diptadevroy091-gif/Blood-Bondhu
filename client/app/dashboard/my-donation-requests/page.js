
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";

const API_URL = "http://localhost:5000/api";

const DISTRICT_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILA_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

const statusLabels = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Cancelled",
};

export default function MyDonationRequestsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeRequest, setActiveRequest] = useState(null);
  const [modalType, setModalType] = useState("");
  const [saving, setSaving] = useState(false);

  // District and Upazila data
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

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

  // Authentication
  useEffect(() => {
    const token = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (!token || !savedUser) {
      router.push("/");
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch {
      router.push("/");
    }
  }, [router]);

  // Fetch District and Upazila data
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLoadingLocations(true);

        const [districtResponse, upazilaResponse] = await Promise.all([
          fetch(DISTRICT_URL),
          fetch(UPAZILA_URL),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Location data could not be loaded.");
        }

        const [districtPayload, upazilaPayload] = await Promise.all([
          districtResponse.json(),
          upazilaResponse.json(),
        ]);

        const districtTable = districtPayload.find(
          (item) => item.type === "table" && item.name === "districts"
        );

        const upazilaTable = upazilaPayload.find(
          (item) => item.type === "table" && item.name === "upazilas"
        );

        if (!districtTable?.data || !upazilaTable?.data) {
          throw new Error("Invalid location data.");
        }

        setDistricts(districtTable.data);
        setUpazilas(upazilaTable.data);
      } catch (err) {
        console.error("Location loading error:", err);
        showNotice("District and Upazila data could not be loaded.");
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchLocations();
  }, []);

  // Filter Upazilas according to selected District
  const filteredUpazilas = upazilas.filter((upazila) => {
    const selectedDistrict = districts.find(
      (district) => district.name === form.recipientDistrict
    );

    return (
      selectedDistrict &&
      String(upazila.district_id) === String(selectedDistrict.id)
    );
  });

  // District change handler
  const handleDistrictChange = (e) => {
    const value = e.target.value;

    setForm((previous) => ({
      ...previous,
      recipientDistrict: value,
      recipientUpazila: "",
    }));
  };

  // Fetch donation requests
  const fetchRequests = useCallback(async () => {
    const token = localStorage.getItem("bloodbondhu-token");
    if (!token) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/donation-requests/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchRequests();
  }, [user, fetchRequests]);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getLocation = (request) =>
    [request.recipientUpazila, request.recipientDistrict]
      .filter(Boolean)
      .join(", ");

  const openView = (request) => {
    setActiveRequest(request);
    setModalType("view");
  };

  const openEdit = (request) => {
    setActiveRequest(request);

    setForm({
      recipientName: request.recipientName || "",
      recipientDistrict: request.recipientDistrict || "",
      recipientUpazila: request.recipientUpazila || "",
      hospitalName: request.hospitalName || "",
      fullAddress: request.fullAddress || "",
      bloodGroup: request.bloodGroup || "",
      donationDate: request.donationDate
        ? String(request.donationDate).slice(0, 10)
        : "",
      donationTime: request.donationTime || "",
      requestMessage: request.requestMessage || "",
    });

    setModalType("edit");
  };

  const closeModal = () => {
    setModalType("");
    setActiveRequest(null);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!activeRequest) return;

    try {
      setSaving(true);

      const token = localStorage.getItem("bloodbondhu-token");

      const response = await fetch(
        `${API_URL}/donation-requests/${activeRequest._id}`,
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
        throw new Error(data.message || "Update failed.");
      }

      closeModal();
      await fetchRequests();
      showNotice("Request updated successfully.");
    } catch (err) {
      showNotice(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRequest = async (request) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the request for ${request.recipientName}?`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("bloodbondhu-token");

      const response = await fetch(
        `${API_URL}/donation-requests/${request._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      await fetchRequests();
      showNotice("Request deleted successfully.");
    } catch (err) {
      showNotice(err.message);
    }
  };

  // Done / Cancel: No browser confirmation popup.
  // Status update হলে website-এর ভিতরে Toast দেখাবে।
  const changeStatus = async (request, status) => {
    try {
      const token = localStorage.getItem("bloodbondhu-token");

      const response = await fetch(
        `${API_URL}/donation-requests/${request._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      await fetchRequests();

      showNotice(
        status === "done"
          ? "Donation completed successfully!"
          : "Donation request cancelled successfully."
      );
    } catch (err) {
      showNotice(err.message);
    }
  };

  if (!user) {
    return <div className="page-loading">Loading dashboard...</div>;
  }

  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";

  const pendingCount = requests.filter(
    (r) => r.status === "pending"
  ).length;

  const progressCount = requests.filter(
    (r) => r.status === "inprogress"
  ).length;

  const doneCount = requests.filter(
    (r) => r.status === "done"
  ).length;

  return (
    <>
      <Navbar user={user} />

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="sidebar-brand">
            <span className="brand-icon">b+</span>
            <span>bloodbondhu</span>
          </div>

          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-nav">
            <Link href="/dashboard" className="sidebar-link">
              <span>▦</span> Overview
            </Link>

            <Link
              href="/dashboard/my-donation-requests"
              className="sidebar-link active"
            >
              <span>♡</span> My Donation Requests
            </Link>

            <Link
              href="/dashboard/create-donation-request"
              className="sidebar-link"
            >
              <span>＋</span> Create Donation Request
            </Link>

            <Link href="/dashboard/profile" className="sidebar-link">
              <span>♙</span> My Profile
            </Link>

            <Link href="/funding" className="sidebar-link">
              <span>৳</span> Funding
            </Link>

            {(isAdmin || isVolunteer) && (
              <Link
                href="/dashboard/all-blood-donation-request"
                className="sidebar-link"
              >
                <span>☷</span> All Requests
              </Link>
            )}

            {isAdmin && (
              <Link href="/dashboard/all-users" className="sidebar-link">
                <span>♧</span> All Users
              </Link>
            )}
          </nav>

          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt="Profile" />
              ) : (
                user.name?.charAt(0)?.toUpperCase()
              )}
            </div>

            <div className="sidebar-user-info">
              <strong>{user.name}</strong>
              <span>{user.role || "donor"}</span>
            </div>
          </div>
        </aside>

        <main className="dashboard-main">
          <div className="workspace-bar">
            <div>
              Workspace <span>/</span> <strong>My requests</strong>
            </div>

            <div className="environment">● Demo environment</div>
          </div>

          <section className="page-content">
            <div className="page-heading">
              <div>
                <p className="eyebrow">YOUR ACTIVITY</p>
                <h1>My Donation Requests</h1>
                <p className="heading-description">
                  Manage and track your blood donation requests.
                </p>
              </div>

              <Link
                href="/dashboard/create-donation-request"
                className="new-request-btn"
              >
                + New Request
              </Link>
            </div>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Total Requests</span>
                <strong>{requests.length}</strong>
              </div>

              <div className="summary-card">
                <span>Pending</span>
                <strong>{pendingCount}</strong>
              </div>

              <div className="summary-card">
                <span>In Progress</span>
                <strong>{progressCount}</strong>
              </div>

              <div className="summary-card">
                <span>Completed</span>
                <strong>{doneCount}</strong>
              </div>
            </div>

            <div className="requests-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">YOUR ACTIVITY</p>
                  <h2>All your requests</h2>
                </div>

                <button
                  className="refresh-btn"
                  onClick={fetchRequests}
                  type="button"
                >
                  ↻ Refresh
                </button>
              </div>

              {error && <div className="error-message">{error}</div>}

              {loading ? (
                <div className="empty-state">Loading your requests...</div>
              ) : requests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">♡</div>
                  <h3>No Donation Requests Yet</h3>
                  <p>
                    You have not created any donation requests yet.
                  </p>
                  <Link
                    href="/dashboard/create-donation-request"
                    className="new-request-btn"
                  >
                    + Create Request
                  </Link>
                </div>
              ) : (
                <>
                  <div className="desktop-table">
                    <table className="requests-table">
                      <colgroup>
                        <col className="recipient-col" />
                        <col className="location-col" />
                        <col className="blood-col" />
                        <col className="date-col" />
                        <col className="status-col" />
                        <col className="actions-col" />
                      </colgroup>

                      <thead>
                        <tr>
                          <th>Recipient</th>
                          <th>Location</th>
                          <th>Blood</th>
                          <th>Date &amp; Time</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {requests.map((request) => (
                          <tr key={request._id}>
                            <td>
                              <strong className="recipient-name">
                                {request.recipientName}
                              </strong>
                              <span className="recipient-hospital">
                                {request.hospitalName}
                              </span>
                            </td>

                            <td className="location-cell">
                              {getLocation(request) || "—"}
                            </td>

                            <td>
                              <span className="blood-badge">
                                {request.bloodGroup}
                              </span>
                            </td>

                            <td>
                              <strong className="date-text">
                                {formatDate(request.donationDate)}
                              </strong>
                              <span className="time-text">
                                {request.donationTime || "—"}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status-badge ${request.status}`}
                              >
                                <span className="status-dot"></span>
                                {statusLabels[request.status] ||
                                  request.status}
                              </span>
                            </td>

                            <td>
                              <div className="action-buttons">
                                <button
                                  className="action-view"
                                  onClick={() => openView(request)}
                                  type="button"
                                >
                                  View
                                </button>

                                {request.status === "pending" && (
                                  <>
                                    <button
                                      className="action-edit"
                                      onClick={() => openEdit(request)}
                                      type="button"
                                    >
                                      Edit
                                    </button>

                                    <button
                                      className="action-delete"
                                      onClick={() => deleteRequest(request)}
                                      type="button"
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}

                                {request.status === "inprogress" && (
                                  <>
                                    <button
                                      className="action-done"
                                      onClick={() =>
                                        changeStatus(request, "done")
                                      }
                                      type="button"
                                    >
                                      Done
                                    </button>

                                    <button
                                      className="action-cancel"
                                      onClick={() =>
                                        changeStatus(request, "canceled")
                                      }
                                      type="button"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                )}

                                {(isAdmin || isVolunteer) &&
                                  request.status === "pending" && (
                                    <button
                                      className="action-done"
                                      onClick={() =>
                                        changeStatus(request, "done")
                                      }
                                      type="button"
                                    >
                                      Done
                                    </button>
                                  )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mobile-request-list">
                    {requests.map((request) => (
                      <article className="request-card" key={request._id}>
                        <div className="request-card-top">
                          <div>
                            <strong>{request.recipientName}</strong>
                            <span>{request.hospitalName}</span>
                          </div>

                          <span className="blood-badge">
                            {request.bloodGroup}
                          </span>
                        </div>

                        <div className="request-card-info">
                          <p>
                            <span>Location</span>
                            <strong>{getLocation(request) || "—"}</strong>
                          </p>

                          <p>
                            <span>Date &amp; Time</span>
                            <strong>
                              {formatDate(request.donationDate)} ·{" "}
                              {request.donationTime || "—"}
                            </strong>
                          </p>
                        </div>

                        <div className="request-card-bottom">
                          <span className={`status-badge ${request.status}`}>
                            <span className="status-dot"></span>
                            {statusLabels[request.status] || request.status}
                          </span>

                          <div className="action-buttons">
                            <button
                              className="action-view"
                              onClick={() => openView(request)}
                              type="button"
                            >
                              View
                            </button>

                            {request.status === "pending" && (
                              <>
                                <button
                                  className="action-edit"
                                  onClick={() => openEdit(request)}
                                  type="button"
                                >
                                  Edit
                                </button>
                                <button
                                  className="action-delete"
                                  onClick={() => deleteRequest(request)}
                                  type="button"
                                >
                                  Delete
                                </button>
                              </>
                            )}

                            {request.status === "inprogress" && (
                              <>
                                <button
                                  className="action-done"
                                  onClick={() =>
                                    changeStatus(request, "done")
                                  }
                                  type="button"
                                >
                                  Done
                                </button>
                                <button
                                  className="action-cancel"
                                  onClick={() =>
                                    changeStatus(request, "canceled")
                                  }
                                  type="button"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {(isAdmin || isVolunteer) &&
                              request.status === "pending" && (
                                <button
                                  className="action-done"
                                  onClick={() =>
                                    changeStatus(request, "done")
                                  }
                                  type="button"
                                >
                                  Done
                                </button>
                              )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="quick-actions">
              <p className="eyebrow">QUICK ACTIONS</p>
              <h3>Make a Difference</h3>

              <Link href="/donation-requests">
                ♡ Browse Requests <span>→</span>
              </Link>

              <Link href="/dashboard/create-donation-request">
                ＋ Create Request <span>→</span>
              </Link>

              <Link href="/dashboard/profile">
                ♙ My Profile <span>→</span>
              </Link>
            </div>
          </section>
        </main>
      </div>

      {notice && (
        <div className="notice-toast" role="status">
          <span className="toast-icon">✓</span>
          {notice}
        </div>
      )}

      {modalType && activeRequest && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="request-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">
                  {modalType === "view" ? "REQUEST DETAILS" : "EDIT REQUEST"}
                </p>
                <h2>
                  {modalType === "view"
                    ? "Donation Request"
                    : "Update Request"}
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                type="button"
              >
                ×
              </button>
            </div>

            {modalType === "view" ? (
              <div className="details-grid">
                {[
                  ["Recipient", activeRequest.recipientName],
                  ["Blood Group", activeRequest.bloodGroup],
                  ["District", activeRequest.recipientDistrict],
                  ["Upazila", activeRequest.recipientUpazila],
                  ["Hospital", activeRequest.hospitalName],
                  ["Full Address", activeRequest.fullAddress],
                  ["Donation Date", formatDate(activeRequest.donationDate)],
                  ["Donation Time", activeRequest.donationTime],
                  ["Status", statusLabels[activeRequest.status]],
                  ["Request Message", activeRequest.requestMessage],
                ].map(([label, value]) => (
                  <div className="detail-item" key={label}>
                    <span>{label}</span>
                    <strong>{value || "—"}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <form onSubmit={handleEdit} className="edit-form">
                <div className="form-grid">
                  <label>
                    Recipient Name
                    <input
                      required
                      value={form.recipientName}
                      onChange={(e) =>
                        setForm({ ...form, recipientName: e.target.value })
                      }
                    />
                  </label>

                  <label>
                    Blood Group
                    <select
                      required
                      value={form.bloodGroup}
                      onChange={(e) =>
                        setForm({ ...form, bloodGroup: e.target.value })
                      }
                    >
                      <option value="">Select Blood Group</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                        (group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  {/* District Dropdown */}
                  <label>
                    District
                    <select
                      required
                      value={form.recipientDistrict}
                      onChange={handleDistrictChange}
                      disabled={loadingLocations}
                    >
                      <option value="">
                        {loadingLocations
                          ? "Loading districts..."
                          : "Select District"}
                      </option>

                      {/* Keep existing district value if not found in dataset */}
                      {form.recipientDistrict &&
                        !districts.some(
                          (district) =>
                            district.name === form.recipientDistrict
                        ) && (
                          <option value={form.recipientDistrict}>
                            {form.recipientDistrict}
                          </option>
                        )}

                      {districts.map((district) => (
                        <option key={district.id} value={district.name}>
                          {district.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Upazila Dropdown */}
                  <label>
                    Upazila
                    <select
                      required
                      value={form.recipientUpazila}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          recipientUpazila: e.target.value,
                        })
                      }
                      disabled={!form.recipientDistrict || loadingLocations}
                    >
                      <option value="">
                        {!form.recipientDistrict
                          ? "Select District First"
                          : loadingLocations
                            ? "Loading upazilas..."
                            : "Select Upazila"}
                      </option>

                      {/* Keep existing Upazila value if not in dataset */}
                      {form.recipientUpazila &&
                        !filteredUpazilas.some(
                          (upazila) =>
                            upazila.name === form.recipientUpazila
                        ) && (
                          <option value={form.recipientUpazila}>
                            {form.recipientUpazila}
                          </option>
                        )}

                      {filteredUpazilas.map((upazila) => (
                        <option key={upazila.id} value={upazila.name}>
                          {upazila.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Hospital Name
                    <input
                      required
                      value={form.hospitalName}
                      onChange={(e) =>
                        setForm({ ...form, hospitalName: e.target.value })
                      }
                    />
                  </label>

                  <label>
                    Full Address
                    <input
                      required
                      value={form.fullAddress}
                      onChange={(e) =>
                        setForm({ ...form, fullAddress: e.target.value })
                      }
                    />
                  </label>

                  <label>
                    Donation Date
                    <input
                      required
                      type="date"
                      value={form.donationDate}
                      onChange={(e) =>
                        setForm({ ...form, donationDate: e.target.value })
                      }
                    />
                  </label>

                  <label>
                    Donation Time
                    <input
                      required
                      type="time"
                      value={form.donationTime}
                      onChange={(e) =>
                        setForm({ ...form, donationTime: e.target.value })
                      }
                    />
                  </label>
                </div>

                <label>
                  Request Message
                  <textarea
                    required
                    rows={3}
                    value={form.requestMessage}
                    onChange={(e) =>
                      setForm({ ...form, requestMessage: e.target.value })
                    }
                  />
                </label>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <style jsx global>{`
        .dashboard-layout {
          display: flex;
          min-height: calc(100vh - 75px);
          background: #f7f7f5;
          color: #292929;
          width: 100%;
        }

        .dashboard-sidebar {
          width: 270px;
          flex: 0 0 270px;
          background: #fff;
          border-right: 1px solid #eae9e6;
          padding: 28px 20px;
          display: flex;
          flex-direction: column;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 21px;
          font-weight: 700;
          margin-bottom: 44px;
          white-space: nowrap;
        }

        .brand-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: #bd4947;
          color: white;
          font-weight: 800;
        }

        .sidebar-label,
        .eyebrow {
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 800;
          color: #a2a19d;
        }

        .sidebar-label {
          margin: 0 0 18px 14px;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sidebar-link {
          text-decoration: none;
          color: #777;
          padding: 14px 12px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 11px;
          font-size: 13px;
          white-space: nowrap;
        }

        .sidebar-link > span {
          font-size: 19px;
          width: 20px;
          flex-shrink: 0;
          text-align: center;
        }

        .sidebar-link:hover,
        .sidebar-link.active {
          background: #fff0ee;
          color: #ad4848;
          font-weight: 700;
        }

        .sidebar-user {
          margin-top: auto;
          padding-top: 22px;
          border-top: 1px solid #eee;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sidebar-avatar,
        .small-avatar {
          width: 40px;
          height: 40px;
          min-width: 40px;
          border-radius: 50%;
          background: #f5e6e3;
          color: #a84747;
          display: grid;
          place-items: center;
          overflow: hidden;
          font-weight: 700;
        }

        .sidebar-avatar img,
        .small-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .sidebar-user-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .sidebar-user-info strong {
          font-size: 13px;
        }

        .sidebar-user-info span {
          color: #999;
          font-size: 11px;
          text-transform: capitalize;
        }

        .dashboard-main {
          flex: 1;
          min-width: 0;
          width: 0;
        }

        .workspace-bar {
          height: 68px;
          background: white;
          border-bottom: 1px solid #eee;
          padding: 0 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #999;
          font-size: 12px;
        }

        .workspace-bar span {
          margin: 0 12px;
          color: #ccc;
        }

        .workspace-bar strong {
          color: #555;
        }

        .environment {
          border: 1px solid #eee;
          border-radius: 30px;
          padding: 9px 13px;
          font-size: 11px;
          color: #777;
          white-space: nowrap;
        }

        .page-content {
          padding: 34px 32px;
          width: 100%;
          min-width: 0;
        }

        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .eyebrow {
          margin: 0 0 12px;
        }

        .page-heading h1 {
          font-size: clamp(25px, 3vw, 32px);
          font-weight: 500;
          letter-spacing: -1px;
          margin: 0;
        }

        .heading-description {
          color: #999;
          font-size: 13px;
          margin: 10px 0 0;
        }

        .new-request-btn,
        .save-btn {
          border: 0;
          background: #bd4947;
          color: white;
          border-radius: 9px;
          padding: 13px 18px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          display: inline-flex;
          justify-content: center;
          align-items: center;
        }

        .new-request-btn:hover,
        .save-btn:hover {
          background: #a83d3b;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .summary-card {
          padding: 18px;
          border: 1px solid #eeece9;
          border-radius: 12px;
          background: #fff;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }

        .summary-card span {
          color: #92918e;
          font-size: 12px;
        }

        .summary-card strong {
          font-size: 27px;
          font-weight: 600;
        }

        .requests-panel {
          background: white;
          border: 1px solid #eeece9;
          border-radius: 13px;
          padding: 24px;
          width: 100%;
          min-width: 0;
        }

        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 22px;
        }

        .panel-heading h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 500;
        }

        .refresh-btn {
          border: 1px solid #eee;
          background: white;
          border-radius: 7px;
          padding: 9px 13px;
          cursor: pointer;
          color: #777;
          white-space: nowrap;
        }

        .desktop-table {
          width: 100%;
          min-width: 0;
        }

        .requests-table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          text-align: left;
        }

        .recipient-col {
          width: 19%;
        }

        .location-col {
          width: 17%;
        }

        .blood-col {
          width: 8%;
        }

        .date-col {
          width: 14%;
        }

        .status-col {
          width: 13%;
        }

        .actions-col {
          width: 29%;
        }

        .requests-table th {
          background: #faf9f8;
          color: #999;
          font-size: 10px;
          font-weight: 700;
          padding: 14px 9px;
          white-space: nowrap;
        }

        .requests-table td {
          padding: 16px 9px;
          border-bottom: 1px solid #f0efed;
          font-size: 11px;
          color: #777;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        .recipient-name,
        .recipient-hospital,
        .date-text,
        .time-text {
          display: block;
        }

        .recipient-name,
        .date-text {
          color: #444;
          font-size: 11px;
          margin-bottom: 6px;
        }

        .recipient-hospital,
        .time-text {
          font-size: 10px;
          color: #aaa;
        }

        .blood-badge {
          background: #fff0ef;
          color: #b64c4b;
          padding: 8px 10px;
          border-radius: 8px;
          font-weight: 800;
          display: inline-block;
          white-space: nowrap;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 9px;
          border-radius: 20px;
          font-size: 10px;
          white-space: nowrap;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          background: currentColor;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .status-badge.pending {
          background: #fff5e6;
          color: #bb8734;
        }

        .status-badge.inprogress {
          background: #edf3ff;
          color: #587db3;
        }

        .status-badge.done {
          background: #e9f7ee;
          color: #478c61;
        }

        .status-badge.canceled {
          background: #f2eeee;
          color: #9b6868;
        }

        .action-buttons {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          white-space: nowrap;
        }

        .action-buttons button {
          border: 0;
          padding: 4px 0;
          background: transparent;
          font-size: 10px;
          cursor: pointer;
          font-weight: 700;
        }

        .action-view {
          color: #777;
        }

        .action-edit {
          color: #6384ae;
        }

        .action-delete,
        .action-cancel {
          color: #b44d4d;
        }

        .action-done {
          color: #438a60;
        }

        .action-buttons button:hover {
          text-decoration: underline;
        }

        .empty-state {
          text-align: center;
          padding: 55px 20px;
          color: #999;
          font-size: 13px;
        }

        .empty-state h3 {
          color: #444;
          font-size: 19px;
          margin: 15px 0 8px;
        }

        .empty-state p {
          margin: 0 auto 20px;
        }

        .empty-icon {
          font-size: 35px;
          color: #bd4947;
        }

        .quick-actions {
          margin-top: 22px;
          background: white;
          border: 1px solid #eeece9;
          border-radius: 12px;
          padding: 22px;
        }

        .quick-actions h3 {
          font-size: 19px;
          font-weight: 500;
          margin: 0 0 16px;
        }

        .quick-actions a {
          display: flex;
          justify-content: space-between;
          align-items: center;
          text-decoration: none;
          padding: 13px 0;
          border-top: 1px solid #f0efed;
          color: #666;
          font-size: 13px;
        }

        .quick-actions a span {
          color: #bd4947;
        }

        .error-message {
          background: #fff0ef;
          color: #ae4242;
          border-radius: 8px;
          padding: 13px;
          margin-bottom: 15px;
          font-size: 13px;
        }

        .notice-toast {
          position: fixed;
          right: 25px;
          top: 90px;
          z-index: 5000;
          background: #292929;
          color: white;
          border-radius: 9px;
          padding: 14px 20px;
          font-size: 13px;
          box-shadow: 0 8px 30px #0002;
          max-width: calc(100vw - 40px);
          display: flex;
          align-items: center;
          gap: 10px;
          animation: toast-slide-in 0.25s ease-out;
        }

        .toast-icon {
          width: 22px;
          height: 22px;
          flex-shrink: 0;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #438a60;
          color: white;
          font-weight: 800;
        }

        @keyframes toast-slide-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 4000;
          background: #17171780;
          backdrop-filter: blur(5px);
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .request-modal {
          background: white;
          width: min(650px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 20px 70px #0003;
        }

        .modal-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .modal-heading h2 {
          margin: 0;
          font-size: 23px;
          font-weight: 600;
        }

        .modal-close {
          border: 0;
          background: #f5f4f2;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          font-size: 23px;
          cursor: pointer;
          color: #666;
        }

        .details-grid,
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .detail-item {
          background: #faf9f8;
          border-radius: 9px;
          padding: 13px;
          min-width: 0;
        }

        .detail-item span {
          display: block;
          font-size: 11px;
          color: #999;
          margin-bottom: 7px;
        }

        .detail-item strong {
          display: block;
          font-size: 13px;
          color: #444;
          overflow-wrap: anywhere;
        }

        .edit-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .edit-form label {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #555;
          min-width: 0;
        }

        .edit-form input,
        .edit-form select,
        .edit-form textarea {
          width: 100%;
          border: 1px solid #e6e4e1;
          border-radius: 8px;
          padding: 12px;
          outline: none;
          background: white;
          color: #333;
          font-size: 13px;
          font-family: inherit;
        }

        .edit-form input:focus,
        .edit-form select:focus,
        .edit-form textarea:focus {
          border-color: #bd4947;
        }

        .edit-form select:disabled {
          background: #f7f7f7;
          color: #999;
          cursor: not-allowed;
        }

        .save-btn {
          align-self: flex-end;
        }

        .save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .page-loading {
          min-height: 70vh;
          display: grid;
          place-items: center;
          color: #888;
        }

        .mobile-request-list {
          display: none;
        }

        @media (min-width: 1200px) {
          .quick-actions {
            display: none;
          }
        }

        @media (max-width: 1100px) {
          .dashboard-sidebar {
            width: 235px;
            flex-basis: 235px;
          }

          .page-content {
            padding: 25px 20px;
          }

          .requests-panel {
            padding: 18px;
          }

          .requests-table th,
          .requests-table td {
            padding-left: 6px;
            padding-right: 6px;
          }

          .action-buttons {
            gap: 6px;
          }

          .action-buttons button {
            font-size: 9px;
          }
        }

        @media (max-width: 800px) {
          .dashboard-layout {
            flex-direction: column;
          }

          .dashboard-sidebar {
            width: 100%;
            flex-basis: auto;
            padding: 12px;
            border-right: 0;
            border-bottom: 1px solid #eee;
          }

          .sidebar-brand,
          .sidebar-label,
          .sidebar-user {
            display: none;
          }

          .sidebar-nav {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 6px;
          }

          .sidebar-link {
            padding: 11px 9px;
            font-size: 12px;
            gap: 8px;
          }

          .dashboard-main {
            width: 100%;
          }

          .workspace-bar {
            height: 55px;
            padding: 0 15px;
          }

          .page-content {
            padding: 20px 14px;
          }

          .summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .desktop-table {
            display: none;
          }

          .mobile-request-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .request-card {
            border: 1px solid #eee;
            border-radius: 10px;
            padding: 15px;
          }

          .request-card-top,
          .request-card-bottom {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }

          .request-card-top > div {
            min-width: 0;
          }

          .request-card-top strong,
          .request-card-top > div > span {
            display: block;
          }

          .request-card-top strong {
            font-size: 13px;
            color: #444;
          }

          .request-card-top > div > span {
            font-size: 10px;
            color: #999;
            margin-top: 5px;
          }

          .request-card-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin: 15px 0;
            padding: 12px 0;
            border-top: 1px solid #eee;
            border-bottom: 1px solid #eee;
          }

          .request-card-info p {
            margin: 0;
            min-width: 0;
          }

          .request-card-info span,
          .request-card-info strong {
            display: block;
          }

          .request-card-info span {
            color: #999;
            font-size: 10px;
            margin-bottom: 5px;
          }

          .request-card-info strong {
            color: #555;
            font-size: 11px;
            overflow-wrap: anywhere;
          }

          .request-card-bottom {
            flex-wrap: wrap;
          }

          .action-buttons {
            gap: 12px;
          }

          .action-buttons button {
            font-size: 11px;
          }
        }

        @media (max-width: 500px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .panel-heading h2 {
            font-size: 17px;
          }

          .requests-panel {
            padding: 14px;
          }

          .details-grid,
          .form-grid {
            grid-template-columns: 1fr;
          }

          .request-modal {
            padding: 20px;
          }

          .environment {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
