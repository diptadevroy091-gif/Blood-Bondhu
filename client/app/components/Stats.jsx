
const stats = [
  { number: "01", label: "Register as a Donor" },
  { number: "02", label: "Find Blood Donors" },
  { number: "03", label: "Save a Life" },
];

export default function Stats() {
  return (
    <section className="stats-section">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.number}>
          <h2>{stat.number}</h2>
          <p>{stat.label}</p>
        </div>
      ))}
    </section>
  );
}
