import "./globals.css";

export const metadata = {
  title: "Omnexis Global",
  description: "Trusted Infrastructure for the Secondary Container Market",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-gray-50 antialiased">
        {children}
      </body>
    </html>
  );
}