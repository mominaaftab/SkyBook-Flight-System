import { Link } from "wouter";
import { Plane, Shield, Clock, Star, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

function AirplaneIllustration() {
  return (
    <svg viewBox="0 0 600 350" className="w-full max-w-2xl mx-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Sky background gradient circles */}
      <circle cx="300" cy="180" r="160" fill="#EFF6FF" />
      <circle cx="300" cy="180" r="120" fill="#DBEAFE" />

      {/* Clouds */}
      <ellipse cx="120" cy="100" rx="55" ry="28" fill="white" opacity="0.9" />
      <ellipse cx="155" cy="90" rx="40" ry="24" fill="white" opacity="0.9" />
      <ellipse cx="85" cy="95" rx="35" ry="20" fill="white" opacity="0.9" />

      <ellipse cx="480" cy="130" rx="50" ry="25" fill="white" opacity="0.9" />
      <ellipse cx="510" cy="120" rx="35" ry="20" fill="white" opacity="0.9" />
      <ellipse cx="450" cy="125" rx="30" ry="18" fill="white" opacity="0.9" />

      <ellipse cx="300" cy="60" rx="40" ry="20" fill="white" opacity="0.7" />
      <ellipse cx="325" cy="52" rx="30" ry="16" fill="white" opacity="0.7" />

      {/* Airplane body */}
      <g transform="translate(300, 175) rotate(-8)">
        {/* Main fuselage */}
        <ellipse cx="0" cy="0" rx="100" ry="22" fill="#1D4ED8" />
        {/* Nose cone */}
        <path d="M100 0 Q130 0 145 8 Q130 16 100 16 Z" fill="#2563EB" />
        {/* Tail */}
        <path d="M-100 0 Q-115 0 -120 -5 L-100 -22 Z" fill="#1E40AF" />
        {/* Tail fin vertical */}
        <path d="M-80 0 L-80 -45 Q-65 -50 -55 -40 L-55 0 Z" fill="#1E40AF" />
        {/* Wings */}
        <path d="M-20 0 L-60 55 L-20 45 L10 0 Z" fill="#2563EB" />
        <path d="M-20 0 L-60 -55 L-20 -45 L10 0 Z" fill="#2563EB" />
        {/* Small rear wings */}
        <path d="M-75 0 L-95 25 L-75 20 L-65 0 Z" fill="#1E40AF" />
        <path d="M-75 0 L-95 -25 L-75 -20 L-65 0 Z" fill="#1E40AF" />
        {/* Windows */}
        <rect x="20" y="-8" width="14" height="10" rx="3" fill="white" opacity="0.8" />
        <rect x="40" y="-8" width="14" height="10" rx="3" fill="white" opacity="0.8" />
        <rect x="60" y="-8" width="14" height="10" rx="3" fill="white" opacity="0.8" />
        <rect x="0" y="-8" width="14" height="10" rx="3" fill="white" opacity="0.8" />
        {/* Engine */}
        <ellipse cx="-10" cy="48" rx="18" ry="10" fill="#1E40AF" />
        <ellipse cx="-10" cy="-48" rx="18" ry="10" fill="#1E40AF" />
      </g>

      {/* Dotted flight path */}
      <path d="M50 280 Q200 200 300 175 Q400 150 550 100" stroke="#BFDBFE" strokeWidth="2" strokeDasharray="8 6" fill="none" />

      {/* Stars/sparkles */}
      <circle cx="200" cy="140" r="3" fill="#60A5FA" opacity="0.6" />
      <circle cx="400" cy="110" r="2" fill="#60A5FA" opacity="0.6" />
      <circle cx="160" cy="200" r="2" fill="#93C5FD" opacity="0.5" />
      <circle cx="440" cy="200" r="3" fill="#93C5FD" opacity="0.5" />
    </svg>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-blue-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Plane className="h-6 w-6 text-blue-600" />
              <span className="font-bold text-xl text-gray-900">SkyBook</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" className="text-gray-700 hover:text-blue-600">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Sign up free</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
                <Star className="h-3.5 w-3.5 fill-blue-700" />
                Trusted by 50,000+ travelers
              </div>
              <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
                Your journey starts
                <span className="text-blue-600"> here</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Book flights to anywhere in the world with ease. Get instant confirmations, real-time updates, and the best prices — all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/signup">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 h-12 text-base w-full sm:w-auto">
                    Book a Flight
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50 px-8 h-12 text-base w-full sm:w-auto">
                    View Available Flights
                  </Button>
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Free cancellation
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Instant confirmation
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  24/7 support
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <AirplaneIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Book your flight in three easy steps and get on your way.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Create an account", desc: "Sign up for free in under a minute. No credit card required to browse flights.", icon: Shield },
              { step: "02", title: "Find your flight", desc: "Search hundreds of routes. Filter by date, destination, and price to find the perfect flight.", icon: Plane },
              { step: "03", title: "Book and confirm", desc: "Submit your booking request. Our admin team reviews and confirms your reservation quickly.", icon: Clock },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="relative bg-blue-50 rounded-2xl p-8 hover:bg-blue-100 transition-colors">
                <div className="absolute -top-4 left-8 bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                  {step}
                </div>
                <div className="mt-4 mb-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Icon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need</h2>
            <p className="text-gray-500 text-lg">Built for modern travelers who value simplicity and reliability.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Real-time status", desc: "Get live updates on your booking status from pending to confirmed." },
              { title: "Admin approvals", desc: "Every booking is personally reviewed and approved by our team." },
              { title: "Booking history", desc: "All your past and upcoming flights in one organized dashboard." },
              { title: "Secure accounts", desc: "Your data is protected with industry-standard encryption." },
              { title: "Multiple destinations", desc: "Hundreds of routes across the globe to explore and book." },
              { title: "Instant notifications", desc: "Get approval messages directly in your booking dashboard." },
            ].map(({ title, desc }) => (
              <div key={title} className="bg-white border border-blue-100 rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="w-2 h-8 bg-blue-600 rounded-full mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-blue-600 rounded-3xl p-12 shadow-xl">
            <Plane className="h-12 w-12 text-white/80 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Ready to take off?</h2>
            <p className="text-blue-100 mb-8 text-lg">Join thousands of travelers who book smarter with SkyBook.</p>
            <Link href="/signup">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 px-10 h-12 text-base font-semibold">
                Get started — it's free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-700">
            <Plane className="h-5 w-5 text-blue-600" />
            <span className="font-semibold">SkyBook</span>
          </div>
          <p className="text-sm text-gray-400">© 2025 SkyBook. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/login" className="hover:text-blue-600">Log in</Link>
            <Link href="/signup" className="hover:text-blue-600">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
