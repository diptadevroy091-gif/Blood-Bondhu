
const steps = [
  {
    number: "01",
    icon: "👤",
    title: "Create an Account",
    description:
      "Join the BloodBondhu community by creating your account. Add your blood group and location to help people find you when every second matters.",
  },
  {
    number: "02",
    icon: "🔍",
    title: "Find Blood Donors",
    description:
      "Find potential blood donors easily by searching their blood group, district and upazila. Connect with people who are ready to make a difference.",
  },
  {
    number: "03",
    icon: "♥",
    title: "Save a Life",
    description:
      "Every blood donation brings hope to someone in need. Connect with donors, offer your support and become a reason someone gets another chance at life.",
  },
];

export default function HowItWorks() {
  return (
    <section className="how-section" id="process">
      <div className="section-heading">
        <span className="section-tag">HOW IT WORKS</span>
        <h2>
          Saving Lives Made <span>Simple</span>
        </h2>
        <p>
          Three simple steps can make a life-changing difference.
        </p>
      </div>

      <div className="steps-grid">
        {steps.map((step) => (
          <div className="step-card" key={step.number}>
            <span className="step-number">{step.number}</span>
            <div className="step-icon">{step.icon}</div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
