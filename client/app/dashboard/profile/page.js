
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const DISTRICT_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILA_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

export default function MyProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const noticeTimerRef = useRef(null);
  const previewObjectUrlRef = useRef(null);

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });

  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState("");

  // Toast notification
  const showNotice = useCallback((message) => {
    setNotice(message);

    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }

    noticeTimerRef.current = window.setTimeout(() => {
      setNotice("");
      noticeTimerRef.current = null;
    }, 3500);
  }, []);

  // Preview image cleanup
  const updatePreview = useCallback((value) => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }

    setPreview(value || "");
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }

      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    };
  }, []);

  // Sync user data with localStorage
  const syncSavedUser = useCallback((updatedUser) => {
    try {
      const savedUser = localStorage.getItem("bloodbondhu-user");
      const previousUser = savedUser ? JSON.parse(savedUser) : {};

      localStorage.setItem(
        "bloodbondhu-user",
        JSON.stringify({
          ...previousUser,
          ...updatedUser,
          id: updatedUser._id || updatedUser.id || previousUser.id,
        })
      );
    } catch (error) {
      console.error("Could not sync saved user:", error);
    }
  }, []);

  // Load Bangladesh districts and upazilas
  useEffect(() => {
    let cancelled = false;

    const loadLocations = async () => {
      try {
        const [districtResponse, upazilaResponse] = await Promise.all([
          fetch(DISTRICT_URL),
          fetch(UPAZILA_URL),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Could not load district and upazila data.");
        }

        const districtData = await districtResponse.json();
        const upazilaData = await upazilaResponse.json();

        const districtTable = districtData.find(
          (item) => item.type === "table" && item.name === "districts"
        );

        const upazilaTable = upazilaData.find(
          (item) => item.type === "table" && item.name === "upazilas"
        );

        if (!cancelled) {
          setDistricts(districtTable?.data || []);
          setUpazilas(upazilaTable?.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          showNotice(error.message || "Could not load location data.");
        }
      } finally {
        if (!cancelled) {
          setLoadingLocations(false);
        }
      }
    };

    loadLocations();

    return () => {
      cancelled = true;
    };
  }, [showNotice]);

  // Fetch profile
  const fetchProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem("bloodbondhu-token");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not load profile.");
      }

      if (!data.user) {
        throw new Error("Profile information was not found.");
      }

      const currentUser = data.user;

      setProfile(currentUser);
      setUser(currentUser);

      setForm({
        name: currentUser.name || "",
        bloodGroup: currentUser.bloodGroup || "",
        district: currentUser.district || "",
        upazila: currentUser.upazila || "",
      });

      updatePreview(currentUser.avatar || "");
      syncSavedUser(currentUser);
    } catch (error) {
      showNotice(error.message || "Could not load profile.");
    } finally {
      setLoading(false);
    }
  }, [router, showNotice, updatePreview, syncSavedUser]);

  // Authentication check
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
      return;
    }

    fetchProfile();
  }, [router, fetchProfile]);

  const isAdmin = user?.role === "admin";
  const isVolunteer = user?.role === "volunteer";

  // Filter upazilas by selected district
  const filteredUpazilas = upazilas.filter((item) => {
    const selectedDistrict = districts.find(
      (district) =>
        district.name.toLowerCase() === form.district.toLowerCase()
    );

    return selectedDistrict
      ? String(item.district_id) === String(selectedDistrict.id)
      : false;
  });

  // Start editing
  const startEditing = () => {
    setForm({
      name: profile.name || "",
      bloodGroup: profile.bloodGroup || "",
      district: profile.district || "",
      upazila: profile.upazila || "",
    });

    updatePreview(profile.avatar || "");
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setIsEditing(true);
  };

  // Cancel editing
  const cancelEditing = () => {
    setForm({
      name: profile.name || "",
      bloodGroup: profile.bloodGroup || "",
      district: profile.district || "",
      upazila: profile.upazila || "",
    });

    updatePreview(profile.avatar || "");
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setIsEditing(false);
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle avatar selection
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showNotice("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotice("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(file);

    previewObjectUrlRef.current = objectUrl;
    setSelectedFile(file);
    setPreview(objectUrl);
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.bloodGroup ||
      !form.district.trim() ||
      !form.upazila.trim()
    ) {
      showNotice("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("bloodbondhu-token");

      if (!token) {
        showNotice("Your session has expired. Please sign in again.");
        router.push("/");
        return;
      }

      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("bloodGroup", form.bloodGroup);
      formData.append("district", form.district.trim());
      formData.append("upazila", form.upazila.trim());

      if (selectedFile) {
        formData.append("avatar", selectedFile);
      }

      const response = await fetch(`${API_URL}/auth/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      if (!data.user) {
        throw new Error("Updated profile information was not returned.");
      }

      const updatedUser = data.user;

      setProfile(updatedUser);
      setUser(updatedUser);

      setForm({
        name: updatedUser.name || "",
        bloodGroup: updatedUser.bloodGroup || "",
        district: updatedUser.district || "",
        upazila: updatedUser.upazila || "",
      });

      updatePreview(updatedUser.avatar || "");
      setSelectedFile(null);
      setIsEditing(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      syncSavedUser(updatedUser);

      showNotice("Profile updated successfully!");
    } catch (error) {
      showNotice(error.message || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <div className="page-loading">Loading dashboard...</div>;
  }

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
              className="sidebar-link"
            >
              <span>♡</span> My Donation Requests
            </Link>

            <Link
              href="/dashboard/create-donation-request"
              className="sidebar-link"
            >
              <span>＋</span> Create Donation Request
            </Link>

            <Link href="/dashboard/profile" className="sidebar-link active">
              <span>♙</span> My Profile
            </Link>

            <Link href="/dashboard/funding" className="sidebar-link">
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
              Workspace <span>/</span> <strong>My Profile</strong>
            </div>

            <div className="active-account">
              <span className="online-dot" />
              Active Account
            </div>
          </div>

          <section className="page-content">
            <div className="page-heading">
              <div>
                <p className="eyebrow">ACCOUNT SETTINGS</p>
                <h1>My Profile</h1>
                <p className="heading-description">
                  View and manage your personal information.
                </p>
              </div>

              {!loading && profile && !isEditing && (
                <button
                  type="button"
                  className="edit-profile-btn"
                  onClick={startEditing}
                >
                  ✎ Edit Profile
                </button>
              )}
            </div>

            {loading ? (
              <div className="loading-state">Loading your profile...</div>
            ) : !profile ? (
              <div className="error-state">
                <h3>Profile could not be loaded</h3>
                <button onClick={fetchProfile} type="button">
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <div className="profile-overview-card">
                  <div className="profile-overview-left">
                    <div className="profile-avatar-wrapper">
                      {isEditing ? (
                        <button
                          type="button"
                          className="profile-avatar-button"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {preview ? (
                            <img src={preview} alt="Profile" />
                          ) : (
                            <span>
                              {profile.name?.charAt(0)?.toUpperCase()}
                            </span>
                          )}
                          <span className="avatar-camera">✎</span>
                        </button>
                      ) : preview ? (
                        <img
                          className="profile-avatar-image"
                          src={profile.avatar}
                          alt="Profile"
                        />
                      ) : (
                        <div className="profile-avatar-placeholder">
                          {profile.name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="profile-overview-info">
                      <h2>{profile.name}</h2>
                      <p>{profile.email}</p>

                      <div className="profile-tags">
                        <span className="role-tag">{profile.role}</span>
                        <span className="blood-tag">
                          {profile.bloodGroup}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="profile-account-status">
                    <span>ACCOUNT STATUS</span>
                    <strong>
                      <i />
                      {profile.status}
                    </strong>
                  </div>
                </div>

                <div className="profile-details-panel">
                  <div className="profile-panel-heading">
                    <div>
                      <p className="eyebrow">
                        {isEditing ? "EDIT INFORMATION" : "PERSONAL DETAILS"}
                      </p>

                      <h2>
                        {isEditing
                          ? "Update Your Information"
                          : "Personal Information"}
                      </h2>

                      <p>
                        {isEditing
                          ? "Change your information and save your updates."
                          : "Your registered account information."}
                      </p>
                    </div>

                    <span
                      className={
                        isEditing ? "edit-mode-label" : "view-mode-label"
                      }
                    >
                      <span />
                      {isEditing ? "Edit Mode" : "View Mode"}
                    </span>
                  </div>

                  {isEditing && (
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleAvatarChange}
                    />
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="profile-fields-grid">
                      <div className="profile-field">
                        <label>Full Name</label>

                        {isEditing ? (
                          <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                          />
                        ) : (
                          <div className="profile-field-value">
                            {profile.name || "—"}
                          </div>
                        )}
                      </div>

                      <div className="profile-field">
                        <label>Email Address</label>
                        <div className="profile-field-value disabled-value">
                          {profile.email || "—"}
                          <span>Registered Account</span>
                        </div>
                        {isEditing && (
                          <small>Email address cannot be changed.</small>
                        )}
                      </div>

                      <div className="profile-field">
                        <label>Blood Group</label>

                        {isEditing ? (
                          <select
                            name="bloodGroup"
                            value={form.bloodGroup}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select Blood Group</option>
                            {bloodGroups.map((group) => (
                              <option key={group} value={group}>
                                {group}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="profile-field-value">
                            <span className="blood-value">
                              {profile.bloodGroup || "—"}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="profile-field">
                        <label>District</label>

                        {isEditing ? (
                          <select
                            name="district"
                            value={form.district}
                            onChange={(e) => {
                              setForm((previous) => ({
                                ...previous,
                                district: e.target.value,
                                upazila: "",
                              }));
                            }}
                            required
                            disabled={loadingLocations}
                          >
                            <option value="">
                              {loadingLocations
                                ? "Loading districts..."
                                : "Select District"}
                            </option>

                            {districts.map((district) => (
                              <option
                                key={district.id}
                                value={district.name}
                              >
                                {district.name}
                              </option>
                            ))}

                            {form.district &&
                              !districts.some(
                                (district) =>
                                  district.name.toLowerCase() ===
                                  form.district.toLowerCase()
                              ) && (
                                <option value={form.district}>
                                  {form.district}
                                </option>
                              )}
                          </select>
                        ) : (
                          <div className="profile-field-value">
                            {profile.district || "—"}
                          </div>
                        )}
                      </div>

                      <div className="profile-field">
                        <label>Upazila</label>

                        {isEditing ? (
                          <select
                            name="upazila"
                            value={form.upazila}
                            onChange={handleChange}
                            required
                            disabled={!form.district || loadingLocations}
                          >
                            <option value="">
                              {!form.district
                                ? "Select District First"
                                : loadingLocations
                                  ? "Loading upazilas..."
                                  : "Select Upazila"}
                            </option>

                            {filteredUpazilas.map((upazila) => (
                              <option
                                key={upazila.id}
                                value={upazila.name}
                              >
                                {upazila.name}
                              </option>
                            ))}

                            {form.upazila &&
                              !filteredUpazilas.some(
                                (upazila) =>
                                  upazila.name.toLowerCase() ===
                                  form.upazila.toLowerCase()
                              ) && (
                                <option value={form.upazila}>
                                  {form.upazila}
                                </option>
                              )}
                          </select>
                        ) : (
                          <div className="profile-field-value">
                            {profile.upazila || "—"}
                          </div>
                        )}
                      </div>

                      <div className="profile-field">
                        <label>Account Role</label>
                        <div className="profile-field-value disabled-value">
                          <span className="role-value">
                            {profile.role || "donor"}
                          </span>
                          <small>Managed by Admin</small>
                        </div>
                      </div>

                      <div className="profile-field">
                        <label>Account Status</label>
                        <div className="profile-field-value">
                          <span
                            className={`account-status-value ${
                              profile.status === "active"
                                ? "active-status"
                                : "blocked-status"
                            }`}
                          >
                            ● {profile.status || "active"}
                          </span>
                        </div>
                      </div>

                      <div className="profile-field">
                        <label>Member Since</label>
                        <div className="profile-field-value">
                          {profile.createdAt
                            ? new Date(profile.createdAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "2-digit",
                                  month: "long",
                                  year: "numeric",
                                }
                              )
                            : "—"}
                        </div>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="edit-form-footer">
                        <div className="photo-hint">
                          <span>ⓘ</span>
                          Profile photo: JPG, PNG or WEBP. Maximum 5MB.
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Change Photo
                          </button>
                        </div>

                        <div className="edit-actions">
                          <button
                            type="button"
                            className="cancel-edit-btn"
                            onClick={cancelEditing}
                            disabled={saving}
                          >
                            Cancel
                          </button>

                          <button
                            type="submit"
                            className="save-profile-btn"
                            disabled={saving}
                          >
                            {saving ? "Saving..." : "✓ Save Changes"}
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                </div>

                {!isEditing && (
                  <div className="profile-tip">
                    <div className="tip-icon">♥</div>
                    <div>
                      <h3>Keep Your Profile Updated</h3>
                      <p>
                        Accurate blood group and location information helps
                        people connect with you when they need blood.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </main>
      </div>

      <Footer />

      {notice && (
        <div className="notice-toast" role="status">
          <span className="toast-icon">✓</span>
          {notice}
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
          gap: 5px;
        }

        .sidebar-link {
          text-decoration: none;
          color: #777;
          padding: 13px 12px;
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
          margin-top: 24px;
          padding: 12px 10px;
          border-top: 1px solid #eee;
          display: flex;
          align-items: center;
          gap: 10px;
          background: #faf9f8;
          border-radius: 10px;
          min-width: 0;
        }

        .sidebar-avatar {
          width: 38px;
          height: 38px;
          min-width: 38px;
          border-radius: 50%;
          background: #f5e6e3;
          color: #a84747;
          display: grid;
          place-items: center;
          overflow: hidden;
          font-weight: 700;
        }

        .sidebar-avatar img {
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
          font-size: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-user-info span {
          color: #999;
          font-size: 10px;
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

        .edit-profile-btn,
        .save-profile-btn {
          border: 0;
          background: #bd4947;
          color: white;
          border-radius: 9px;
          padding: 13px 19px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: 0.2s;
        }

        .edit-profile-btn:hover,
        .save-profile-btn:hover {
          background: #a83d3b;
        }

        .profile-overview-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: white;
          border: 1px solid #eeece9;
          border-radius: 13px;
          padding: 23px;
          margin-bottom: 20px;
        }

        .profile-overview-left {
          display: flex;
          align-items: center;
          gap: 18px;
          min-width: 0;
        }

        .profile-avatar-wrapper {
          width: 82px;
          height: 82px;
          min-width: 82px;
          position: relative;
        }

        .profile-avatar-image,
        .profile-avatar-placeholder,
        .profile-avatar-button {
          width: 82px;
          height: 82px;
          border-radius: 50%;
          object-fit: cover;
          overflow: hidden;
        }

        .profile-avatar-image,
        .profile-avatar-placeholder {
          border: 3px solid #f5e6e3;
        }

        .profile-avatar-placeholder {
          display: grid;
          place-items: center;
          background: #f5e6e3;
          color: #a84747;
          font-size: 29px;
          font-weight: 800;
        }

        .profile-avatar-button {
          position: relative;
          display: block;
          padding: 0;
          border: 3px solid #f5e6e3;
          background: #f5e6e3;
          cursor: pointer;
        }

        .profile-avatar-button img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }

        .profile-avatar-button > span:first-child {
          display: grid;
          place-items: center;
          width: 100%;
          height: 100%;
          color: #a84747;
          font-size: 25px;
        }

        .avatar-camera {
          position: absolute;
          right: -1px;
          bottom: 0;
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          background: #bd4947;
          color: white;
          border: 2px solid white;
          border-radius: 50%;
          font-size: 12px;
        }

        .profile-overview-info {
          min-width: 0;
        }

        .profile-overview-info h2 {
          font-size: 20px;
          font-weight: 700;
          margin: 0 0 6px;
          overflow-wrap: anywhere;
        }

        .profile-overview-info > p {
          color: #999;
          font-size: 12px;
          margin: 0 0 12px;
          overflow-wrap: anywhere;
        }

        .profile-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .role-tag,
        .blood-tag {
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .role-tag {
          color: #666;
          background: #f3f3f2;
        }

        .blood-tag {
          color: #b64c4b;
          background: #fff0ef;
        }

        .profile-account-status {
          border-left: 1px solid #eee;
          padding-left: 25px;
          min-width: 130px;
        }

        .profile-account-status > span {
          display: block;
          font-size: 10px;
          letter-spacing: 1px;
          color: #999;
          margin-bottom: 10px;
          font-weight: 700;
        }

        .profile-account-status strong {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #438a60;
          font-size: 12px;
          text-transform: capitalize;
        }

        .profile-account-status strong i {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #438a60;
        }

        .profile-details-panel {
          background: white;
          border: 1px solid #eeece9;
          border-radius: 13px;
          padding: 25px;
        }

        .profile-panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding-bottom: 21px;
          border-bottom: 1px solid #eee;
          margin-bottom: 23px;
        }

        .profile-panel-heading h2 {
          font-size: 20px;
          font-weight: 500;
          margin: 0 0 7px;
        }

        .profile-panel-heading > div > p:last-child {
          font-size: 12px;
          color: #999;
          margin: 0;
        }

        .view-mode-label,
        .edit-mode-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 700;
          padding: 8px 12px;
          border-radius: 25px;
          white-space: nowrap;
        }

        .view-mode-label {
          color: #438a60;
          background: #e9f7ee;
        }

        .edit-mode-label {
          color: #b64c4b;
          background: #fff0ef;
        }

        .view-mode-label span,
        .edit-mode-label span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: currentColor;
        }

        .profile-fields-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px 20px;
        }

        .profile-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          min-width: 0;
        }

        .profile-field label {
          font-size: 12px;
          font-weight: 700;
          color: #666;
        }

        .profile-field-value,
        .profile-field input,
        .profile-field select {
          width: 100%;
          min-height: 46px;
          border: 1px solid #eeece9;
          background: #faf9f8;
          border-radius: 8px;
          padding: 12px 14px;
          color: #444;
          font-size: 13px;
          display: flex;
          align-items: center;
          overflow-wrap: anywhere;
        }

        .profile-field input,
        .profile-field select {
          background: white;
          outline: none;
          font-family: inherit;
        }

        .profile-field select {
          cursor: pointer;
        }

        .profile-field select:disabled {
          background: #f5f4f2;
          color: #999;
          cursor: not-allowed;
        }

        .profile-field input:focus,
        .profile-field select:focus {
          border-color: #bd4947;
          box-shadow: 0 0 0 3px #bd494710;
        }

        .disabled-value {
          background: #f5f4f2;
          color: #888;
          justify-content: space-between;
          gap: 8px;
        }

        .disabled-value > span,
        .disabled-value small {
          font-size: 9px;
          color: #999;
        }

        .blood-value {
          color: #b64c4b;
          background: #fff0ef;
          padding: 5px 11px;
          border-radius: 7px;
          font-weight: 800;
        }

        .role-value {
          text-transform: capitalize;
          color: #555 !important;
          font-size: 12px !important;
          font-weight: 700;
        }

        .account-status-value {
          font-size: 12px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .active-status {
          color: #438a60;
        }

        .blocked-status {
          color: #b64c4b;
        }

        .edit-form-footer {
          border-top: 1px solid #eee;
          margin-top: 25px;
          padding-top: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .photo-hint {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
          color: #999;
          font-size: 11px;
        }

        .photo-hint > span {
          color: #bd4947;
        }

        .photo-hint button {
          border: 0;
          background: #fff0ef;
          color: #b64c4b;
          padding: 7px 10px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .edit-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .cancel-edit-btn {
          border: 1px solid #e6e4e1;
          background: white;
          color: #666;
          border-radius: 8px;
          padding: 12px 18px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .cancel-edit-btn:hover {
          background: #f7f7f5;
        }

        .save-profile-btn:disabled,
        .cancel-edit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .profile-tip {
          margin-top: 20px;
          background: white;
          border: 1px solid #eeece9;
          border-radius: 12px;
          padding: 19px;
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .tip-icon {
          width: 43px;
          height: 43px;
          min-width: 43px;
          display: grid;
          place-items: center;
          background: #fff0ef;
          color: #bd4947;
          border-radius: 10px;
          font-size: 21px;
        }

        .profile-tip h3 {
          font-size: 14px;
          margin: 0 0 6px;
          font-weight: 700;
        }

        .profile-tip p {
          font-size: 11px;
          color: #999;
          line-height: 1.6;
          margin: 0;
        }

        .loading-state,
        .error-state {
          min-height: 250px;
          background: white;
          border: 1px solid #eeece9;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: #999;
          font-size: 13px;
          gap: 15px;
        }

        .error-state h3 {
          color: #555;
        }

        .error-state button {
          border: 0;
          background: #bd4947;
          color: white;
          padding: 10px 18px;
          border-radius: 8px;
          cursor: pointer;
        }

        /* Toast: horizontally centered */
        .notice-toast {
          position: fixed;
          left: 50%;
          top: 90px;
          transform: translateX(-50%);
          z-index: 5000;
          background: #292929;
          color: white;
          border-radius: 9px;
          padding: 14px 20px;
          font-size: 13px;
          box-shadow: 0 8px 30px #0002;
          width: max-content;
          max-width: calc(100vw - 30px);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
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

        .page-loading {
          min-height: 70vh;
          display: grid;
          place-items: center;
          color: #888;
        }

        @media (max-width: 1100px) {
          .dashboard-sidebar {
            width: 235px;
            flex-basis: 235px;
          }

          .page-content {
            padding: 25px 20px;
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

          .profile-overview-card {
            padding: 17px;
          }

          .profile-details-panel {
            padding: 19px;
          }
        }

        @media (max-width: 550px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .edit-profile-btn {
            width: 100%;
          }

          .profile-overview-card {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-account-status {
            border-left: 0;
            border-top: 1px solid #eee;
            padding: 13px 0 0;
            width: 100%;
          }

          .profile-fields-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .profile-panel-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .edit-form-footer {
            align-items: stretch;
            flex-direction: column;
          }

          .edit-actions {
            width: 100%;
          }

          .edit-actions button {
            flex: 1;
          }

          .notice-toast {
            left: 50%;
            right: auto;
            top: 75px;
            transform: translateX(-50%);
            width: max-content;
            max-width: calc(100vw - 30px);
          }
        }
      `}</style>
    </>
  );
}
