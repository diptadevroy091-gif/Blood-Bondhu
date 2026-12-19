
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Chatbot from "./components/Chatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "BloodBondhu | Donate Blood, Save Lives",
  description:
    "BloodBondhu connects blood donors with people in need. Find blood donors by blood group and location, and help save lives.",
  applicationName: "BloodBondhu",
  keywords: [
    "BloodBondhu",
    "Blood Donation",
    "Blood Donor",
    "Find Blood Donors",
    "Blood Donation Bangladesh",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Chatbot />
      </body>
    </html>
  );
}
