
import Link from "next/link";

export default function Hero({ onRegister }) {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="hero-badge">
          <span className="badge-dot" />
          Donate Blood, Save Lives
        </span>

        <h1>
          Every Drop Can
          <br />
          <span>Save a Life.</span>
        </h1>

        <p>
          Connect with blood donors near you and help someone
          get a second chance at life. Your small act can make
          a big difference.
        </p>

        <div className="hero-actions">
          <button className="primary-btn" onClick={onRegister}>
            Become a Donor <span>↗</span>
          </button>

          <Link href="/search" className="secondary-btn">
            Find Blood Donors
          </Link>
        </div>

        <div className="hero-trust">
          <span>♥</span>
          <p>Be someone's reason to smile today.</p>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-image-card">
          <div className="hero-heart">♥</div>
          <span className="hero-image-label">Give Blood, Give Life</span>
          <span className="hero-image-subtitle">
            A little kindness goes a long way.
          </span>
        </div>

        <div className="floating-card floating-card-top">
          <span>♥</span>
          <div>
            <strong>Save Lives</strong>
            <small>One donation matters</small>
          </div>
        </div>

        <div className="floating-card floating-card-bottom">
          <span>✚</span>
          <div>
            <strong>Be a Hero</strong>
            <small>Become a blood donor</small>
          </div>
        </div>
      </div>
    </section>
  );
}
