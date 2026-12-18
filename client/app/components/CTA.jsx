
export default function CTA({ onRegister }) {
  return (
    <section className="cta-section" id="about">
      <div className="cta-content">
        <span className="section-tag">BE A LIFESAVER</span>
        <h2>
          Someone Out There
          <br />
          Needs <span>Your Blood.</span>
        </h2>
        <p>
          Your one donation can bring hope to someone and happiness
          to an entire family. Join BloodBondhu today.
        </p>

        <button className="primary-btn" onClick={onRegister}>
          Join Our Community <span>↗</span>
        </button>
      </div>
    </section>
  );
}
