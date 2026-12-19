
"use client";

import { useCallback, useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import HowItWorks from "./components/HowItWorks";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import Toast from "./components/Toast";

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("login");
  const [toast, setToast] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("bloodbondhu-user");

      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("User loading error:", error);
      localStorage.removeItem("bloodbondhu-user");
    }
  }, []);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  const openLogin = () => {
    setModalMode("login");
    setModalOpen(true);
  };

  // Register button handler
  const openRegister = () => {
    const token = localStorage.getItem("bloodbondhu-token");
    const savedUser = localStorage.getItem("bloodbondhu-user");

    if (token && savedUser) {
      let currentUser = null;

      try {
        currentUser = JSON.parse(savedUser);
      } catch (error) {
        console.error("User data error:", error);
      }

      if (currentUser) {
        setUser(currentUser);

        setToast({
          message: "You’re already registered with BloodBondhu! ❤️",
          type: "success",
        });

        return;
      }
    }

    setModalMode("register");
    setModalOpen(true);
  };

  const switchModal = () => {
    setModalMode((current) =>
      current === "login" ? "register" : "login"
    );
  };

  const handleAuthSuccess = (message, loggedInUser) => {
    let currentUser = loggedInUser;

    if (!currentUser) {
      try {
        const savedUser = localStorage.getItem("bloodbondhu-user");
        currentUser = savedUser ? JSON.parse(savedUser) : null;
      } catch (error) {
        console.error("User data error:", error);
      }
    }

    setUser(currentUser);
    setModalOpen(false);

    setToast({
      message,
      type: "success",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("bloodbondhu-token");
    localStorage.removeItem("bloodbondhu-user");

    setUser(null);
    setModalOpen(false);

    setToast({
      message: "Logged out successfully.",
      type: "success",
    });
  };

  return (
    <>
      <Navbar
        user={user}
        onLogin={openLogin}
        onRegister={openRegister}
        onLogout={handleLogout}
      />

      <main>
        <Hero onRegister={openRegister} />
        <Stats />
        <HowItWorks />
        <CTA onRegister={openRegister} />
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
    </>
  );
}
