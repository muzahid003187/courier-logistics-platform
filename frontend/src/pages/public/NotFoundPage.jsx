import { Link } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md page-card p-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center mb-4">
          <FiCompass className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold">404</h1>
        <h2 className="mt-2 text-lg font-bold">Page Not Found</h2>
        <p className="mt-2 text-sm text-base-content/65">
          The page you are looking for might have been moved, removed, or doesn&apos;t exist.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="btn btn-primary btn-sm">
            Back to Home
          </Link>
          <Link to="/track" className="btn btn-outline btn-sm">
            Track Parcel
          </Link>
        </div>
      </div>
    </div>
  );
}
