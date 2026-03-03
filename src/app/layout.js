import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "AnonConnect — Meet Strangers Anonymously",
  description: "Random anonymous chat with video calling, voice, and media sharing",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#07060f" />
      </head>
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: "#141228", color: "#e5e7eb", border: "1px solid #1e1b3a", borderRadius: "14px", fontSize: "14px" },
          }}
        />
      </body>
    </html>
  );
}
