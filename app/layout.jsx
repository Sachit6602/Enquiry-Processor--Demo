import './globals.css'

export const metadata = {
  title: 'NSP Cases | Enquiry Processor',
  description: 'Internal tool for processing customer enquiry emails',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#111] font-sans antialiased">
        {/* Top Navbar */}


        <main className="max-w-[1400px] mx-auto px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
