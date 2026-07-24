import "./globals.css";

export const metadata = {
  title: "Facturis",
  description: "Private AI bookkeeping — invoice in → extracted, reviewed, booked.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
