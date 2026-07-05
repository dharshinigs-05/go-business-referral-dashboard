import { Link, useNavigate } from "react-router-dom";
import { clearToken } from "../api/client";

export default function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant sticky top-0 z-50">
      <div className="max-w-container-max mx-auto flex items-center justify-between gap-md px-md md:px-lg py-sm">
        <Link
          to="/"
          aria-label="Go to dashboard home"
          className="text-headline-sm font-bold text-primary tracking-tight"
        >
          Go Business
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-lg">
          <Link
            to="/"
            className="text-label-md text-on-surface-variant hover:text-primary transition-colors"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-label-md text-on-surface bg-surface-container-low border border-outline-variant rounded-full px-md py-xs hover:border-primary hover:text-primary transition-colors"
          >
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
