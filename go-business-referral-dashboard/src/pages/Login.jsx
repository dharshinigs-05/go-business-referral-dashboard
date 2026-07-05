import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, setToken } from "../api/client";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isRequesting, setIsRequesting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    // Every click performs the POST, regardless of field contents.
    // The API's own response governs whether we proceed or stay put.
    setIsRequesting(true);
    setError("");

    try {
      const result = await login(email, password);
      if (result.token) {
        setToken(result.token);
        navigate("/", { replace: true });
      } else {
        setError(result.message || "Invalid email or password");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsRequesting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-md py-xl">
      <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg p-xl">
        <h1 className="text-headline-lg text-primary text-center mb-xs">Go Business</h1>
        <p className="text-body-md text-on-surface-variant text-center mb-lg">
          Sign in to open your referral dashboard.
        </p>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
          <div className="flex flex-col gap-xs">
            <label htmlFor="email" className="text-label-md text-on-surface">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full border border-outline rounded-md px-md py-sm text-body-md text-on-surface bg-surface-container-lowest outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="password" className="text-label-md text-on-surface">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full border border-outline rounded-md px-md py-sm text-body-md text-on-surface bg-surface-container-lowest outline-none focus:border-primary transition-colors"
            />
          </div>

          {error && (
            <p role="alert" className="text-body-sm text-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            aria-busy={isRequesting}
            className="mt-sm bg-primary text-on-primary rounded-md py-sm text-label-md font-semibold hover:bg-primary/90 active:scale-[0.99] transition-all"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
