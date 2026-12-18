
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-icon">✚</span>
            <span>Blood<span>Bondhu</span></span>
          </Link>

          <p>
            Connecting hearts, matching donors and saving lives.
            Together, we can make every drop count.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link href="/">Home</Link>
          <Link href="/search">Find Donors</Link>
          <Link href="/donation-requests">Donation Requests</Link>
        </div>

        <div className="footer-links">
          <h3>Get Involved</h3>
          <Link href="/search">Donate Blood</Link>
          <Link href="/#about">About Us</Link>
          <Link href="/#process">How It Works</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} BloodBondhu. All rights reserved.</p>
        <p>Made with ♥ to save lives.</p>
      </div>
    </footer>
  );
}
