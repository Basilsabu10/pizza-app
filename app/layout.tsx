import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Slice of Heaven Pizza Shop',
  description: 'Fresh, Hot, and Delivered to Your Door!',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100">
        <header className="bg-red-600 text-white text-center py-8">
          <h1 className="text-4xl font-bold mb-2">🍕 Slice of Heaven Pizza</h1>
          <p className="text-lg">Fresh, Hot, and Delivered to Your Door!</p>
        </header>

        <nav className="bg-gray-800 text-white p-4 text-center">
          <a href="/" className="hover:underline mr-6">
            Home
          </a>
          <a href="/menu" className="hover:underline mr-6">
            Menu
          </a>
          <a href="#about" className="hover:underline mr-6">
            About
          </a>
          <a href="#contact" className="hover:underline">
            Contact
          </a>
        </nav>

        <main>{children}</main>

        <footer className="text-center p-4 bg-gray-800 text-white mt-12">
          <p>&copy; 2026 Slice of Heaven Pizza Shop. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
