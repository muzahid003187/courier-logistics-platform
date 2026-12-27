import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiPhone, FiTruck } from 'react-icons/fi';
import { APP_NAME } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="bg-secondary text-secondary-content border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2 font-extrabold text-xl">
            <span className="w-8 h-8 rounded-lg bg-primary text-primary-content flex items-center justify-center">
              <FiTruck className="w-4 h-4" />
            </span>
            <span>{APP_NAME}</span>
          </Link>
          <p className="mt-3 text-sm text-secondary-content/70 max-w-xs leading-relaxed">
            Fast, reliable, and transparent courier &amp; logistics management for
            businesses and everyday deliveries.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-content/90">
            Quick Links
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-secondary-content/70">
            <li><Link to="/" className="hover:text-white transition">Home</Link></li>
            <li><Link to="/track" className="hover:text-white transition">Track a Shipment</Link></li>
            <li><Link to="/login" className="hover:text-white transition">Sign In</Link></li>
            <li><Link to="/signup" className="hover:text-white transition">Create Account</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-content/90">
            Support
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-secondary-content/70">
            <li className="flex items-center gap-2"><FiMail className="w-4 h-4 text-accent" /> support@swiftroute.dev</li>
            <li className="flex items-center gap-2"><FiPhone className="w-4 h-4 text-accent" /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><FiMapPin className="w-4 h-4 text-accent" /> Motijheel Hub, Dhaka</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-secondary-content/50">
        © {new Date().getFullYear()} {APP_NAME} Courier &amp; Logistics Platform. Built with React, FastAPI &amp; PostgreSQL.
      </div>
    </footer>
  );
}
