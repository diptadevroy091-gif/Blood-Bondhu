
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const DISTRICT_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILA_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

function getTableData(json, tableName) {
  return (
    json.find(
      (item) => item.type === "table" && item.name === tableName
    )?.data || []
  );
}

export default function AuthModal({
  isOpen,
  mode,
  onClose,
  onSwitch,
  onSuccess,
}) {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedUpazila, setSelectedUpazila] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isRegister = mode === "register";

  useEffect(() => {
    if (!isOpen || !isRegister || districts.length > 0) return;

    async function loadLocations() {
      setLoadingLocation(true);
      setLocationError("");

      try {
        const [districtResponse, upazilaResponse] = await Promise.all([
          fetch(DISTRICT_URL),
          fetch(UPAZILA_URL),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Location data could not be loaded.");
        }

        const districtJson = await districtResponse.json();
        const upazilaJson = await upazilaResponse.json();

        setDistricts(getTableData(districtJson, "districts"));
        setUpazilas(getTableData(upazilaJson, "upazilas"));
      } catch (error) {
        setLocationError(
          "District and Upazila data could not be loaded. Please refresh."
        );
      } finally {
        setLoadingLocation(false);
      }
    }

    loadLocations();
  }, [isOpen, isRegister, districts.length]);

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  useEffect(() => {
    if (!isOpen) {
      setErrorMessage("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredUpazilas = upazilas.filter(
    (item) => String(item.district_id) === selectedDistrict
  );

  function handleDistrictChange(event) {
    setSelectedDistrict(event.target.value);
    setSelectedUpazila("");
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Avatar image must be smaller than 5 MB.");
      return;
    }

    setErrorMessage("");
    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setErrorMessage("");

    const form = event.currentTarget;

    try {
      setLoading(true);

      let response;

      if (isRegister) {
        const password = form.password.value;
        const confirmPassword = form.confirmPassword.value;

        if (password !== confirmPassword) {
          setErrorMessage("Password and Confirm Password do not match.");
          return;
        }

        if (!avatar) {
          setErrorMessage("Please upload your avatar.");
          return;
        }

        if (!selectedDistrict || !selectedUpazila) {
          setErrorMessage("Please select your District and Upazila.");
          return;
        }

        const district = districts.find(
          (item) => String(item.id) === selectedDistrict
        );

        const upazila = upazilas.find(
          (item) => String(item.id) === selectedUpazila
        );

        if (!district || !upazila) {
          setErrorMessage("Invalid District or Upazila selected.");
          return;
        }

        const formData = new FormData();

        formData.append("name", form.name.value.trim());
        formData.append("email", form.email.value.trim());
        formData.append("password", password);
        formData.append("bloodGroup", form.bloodGroup.value);
        formData.append("district", district.name);
        formData.append("upazila", upazila.name);
        formData.append("avatar", avatar);

        response = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: form.email.value.trim(),
            password: form.password.value,
          }),
        });
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (!data.token || !data.user) {
        throw new Error("Authentication response is incomplete.");
      }

      // Save authentication information
      localStorage.setItem("bloodbondhu-token", data.token);
      localStorage.setItem(
        "bloodbondhu-user",
        JSON.stringify(data.user)
      );

      const successMessage = isRegister
        ? "Registration successful!"
        : "Login successful!";

      // Close modal and update parent
      onClose?.();
      onSuccess?.(successMessage, data.user);

      // Redirect to Dashboard after successful authentication
      router.push("/dashboard");
    } catch (error) {
      setErrorMessage(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="auth-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close modal"
          type="button"
        >
          ×
        </button>

        <div className="auth-header">
          <div className="auth-logo">✚</div>

          <h2>
            {isRegister ? "Join BloodBondhu" : "Welcome Back"}
          </h2>

          <p>
            {isRegister
              ? "Create your donor account and help save lives."
              : "Login to continue to your account."}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Full Name</label>
              <input
                name="name"
                type="text"
                placeholder="Enter your full name"
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            required
          />

          {isRegister && (
            <>
              <label>Profile Avatar</label>
              <input
                name="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                required
              />

              {avatarPreview && (
                <div className="avatar-preview">
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    style={{
                      width: "85px",
                      height: "85px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      marginTop: "12px",
                    }}
                  />
                </div>
              )}

              <label>Blood Group</label>
              <select name="bloodGroup" defaultValue="" required>
                <option value="" disabled>
                  Select blood group
                </option>

                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>

              <label>District</label>
              <select
                name="district"
                value={selectedDistrict}
                onChange={handleDistrictChange}
                required
                disabled={loadingLocation || districts.length === 0}
              >
                <option value="">
                  {loadingLocation
                    ? "Loading districts..."
                    : "Select district"}
                </option>

                {districts.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.name}
                  </option>
                ))}
              </select>

              <label>Upazila</label>
              <select
                name="upazila"
                value={selectedUpazila}
                onChange={(event) =>
                  setSelectedUpazila(event.target.value)
                }
                required
                disabled={!selectedDistrict}
              >
                <option value="">
                  {selectedDistrict
                    ? "Select upazila"
                    : "Select district first"}
                </option>

                {filteredUpazilas.map((upazila) => (
                  <option key={upazila.id} value={upazila.id}>
                    {upazila.name}
                  </option>
                ))}
              </select>

              {locationError && (
                <p style={{ color: "red", fontSize: "12px" }}>
                  {locationError}
                </p>
              )}
            </>
          )}

          <label>Password</label>

          <div className="password-field">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              required
              minLength={6}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {isRegister && (
            <>
              <label>Confirm Password</label>
              <input
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                required
                minLength={6}
              />
            </>
          )}

          {errorMessage && (
            <p
              role="alert"
              style={{
                color: "#dc2626",
                fontSize: "13px",
                margin: "8px 0",
              }}
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="primary-btn auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={onSwitch}
            disabled={loading}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
