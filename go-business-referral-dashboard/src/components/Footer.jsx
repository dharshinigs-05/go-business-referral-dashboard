export default function Footer() {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant mt-auto">
      <div className="max-w-container-max mx-auto flex flex-col md:flex-row items-center justify-between gap-sm px-md md:px-lg py-md">
        <span className="text-label-md font-bold text-on-surface">Go Business</span>

        <nav aria-label="Footer" className="flex items-center gap-lg">
          <a
            href="#about"
            className="text-body-sm text-secondary hover:text-primary transition-colors"
          >
            About
          </a>
          <a
            href="#privacy"
            className="text-body-sm text-secondary hover:text-primary transition-colors"
          >
            Privacy
          </a>
        </nav>

        <span className="text-body-sm text-on-surface-variant">© 2024 Go Business</span>
      </div>
    </footer>
  );
}
