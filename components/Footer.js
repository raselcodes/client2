import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 text-primary-content brand-gradient">
      <div className="max-w-6xl mx-auto px-6 py-12 grid gap-8 md:grid-cols-4">
        <div>
          <h3 className="text-2xl font-extrabold text-white">Pizza &amp; Pitha</h3>
          <p className="mt-2 text-sm opacity-85">
            Fresh Pizza and traditional Pitha from verified home vendors. Order in minutes, enjoy at home.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-3">Explore</h4>
          <ul className="space-y-1.5 text-sm opacity-90">
            <li><Link href="/browse">Browse Pizza &amp; Pitha</Link></li>
            <li><Link href="/browse?category=Pizza">Pizza</Link></li>
            <li><Link href="/browse?category=Pitha">Pitha</Link></li>
            <li><Link href="/premium">Vendor Premium</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Your account</h4>
          <ul className="space-y-1.5 text-sm opacity-90">
            <li><Link href="/dashboard">Dashboard</Link></li>
            <li><Link href="/dashboard/my-orders">My Orders</Link></li>
            <li><Link href="/dashboard/profile">Profile Settings</Link></li>
            <li><Link href="/register">Become a Vendor</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Contact</h4>
          <p className="text-sm opacity-90">
            Dhaka, Bangladesh
            <br />hello@pizza-pitha.example
            <br />+880 1700-000000
          </p>
          <p className="text-xs opacity-75 mt-3">Food orders use Demo Payment — no real online payment is taken at checkout.</p>
        </div>
      </div>
      <p className="text-center text-xs opacity-75 pb-6">© {new Date().getFullYear()} Pizza &amp; Pitha Marketplace. All rights reserved.</p>
    </footer>
  );
}
