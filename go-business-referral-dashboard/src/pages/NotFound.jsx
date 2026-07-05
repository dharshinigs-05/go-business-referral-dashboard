import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-center px-md">
      <p className="text-display-sm text-primary mb-sm">404</p>
      <h1 className="text-headline-lg text-on-surface mb-md">Page not found</h1>
      <Link to="/" className="text-primary text-label-md hover:underline">
        ← Back to dashboard
      </Link>
    </div>
  );
}
