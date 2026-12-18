
const steps = [
  {
    number: "01",
    icon: "👤",
    title: "Create an Account",
    description:
      "Register as a donor and provide your blood group and location.",
  },
  {
    number: "02",
    icon: "🔍",
    title: "Find Blood Donors",
    description:
      "Search for available donors by blood group, district and upazila.",
  },
  {
    number: "03",
    icon: "♥",
    title: "Save a Life",
    description:
      "Connect with a donor and help someone in need of blood.",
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
