import Cookies from "js-cookie";

const AUTH_URL =
  "https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin";
const REFERRALS_URL =
  "https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals";

const TOKEN_COOKIE = "jwt_token";

/**
 * Attempts to parse a fetch Response body as JSON.
 * Falls back to an empty object if the body is empty or not valid JSON.
 */
async function safeJson(response) {
  try {
    return await response.json();
  } catch (err) {
    return {};
  }
}

function buildQueryString(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

/**
 * POSTs credentials to the sign-in endpoint. Always performs the request,
 * regardless of whether email/password are empty — validation is left
 * entirely to the API's response.
 */
export async function login(email, password) {
  const response = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const body = await safeJson(response);

  if (!response.ok) {
    return { token: null, message: body.message || "Invalid email or password" };
  }

  const token = body?.data?.token || null;
  if (!token) {
    return { token: null, message: body.message || "Invalid email or password" };
  }

  return { token, message: null };
}

export function getToken() {
  return Cookies.get(TOKEN_COOKIE);
}

export function setToken(token) {
  Cookies.set(TOKEN_COOKIE, token);
}

export function clearToken() {
  Cookies.remove(TOKEN_COOKIE);
}

/**
 * Performs an authenticated GET request against the referrals base URL.
 * Throws an Error (with a `.status` property) on network failure or a
 * non-2xx HTTP status, carrying whatever message the API provided.
 */
async function authedGet(url) {
  const token = getToken();

  let response;
  try {
    response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch (networkError) {
    throw new Error("Unable to reach the server. Please check your connection.");
  }

  const body = await safeJson(response);

  if (!response.ok) {
    const message = body?.message || "Failed to load referrals.";
    const error = new Error(`${message} (Status: ${response.status})`);
    error.status = response.status;
    throw error;
  }

  return body;
}

function normalizeDashboardPayload(body) {
  const data = body?.data ?? body ?? {};
  return {
    metrics: Array.isArray(data.metrics) ? data.metrics : [],
    serviceSummary: data.serviceSummary ?? null,
    referral: data.referral ?? null,
    referrals: Array.isArray(data.referrals)
      ? data.referrals
      : Array.isArray(data)
      ? data
      : [],
  };
}

/**
 * Fetches the full dashboard payload (metrics, service summary, referral
 * link/code, and the referrals list) with optional search + sort params.
 * Pagination is NOT sent to the API — it always returns the full matching
 * set and the UI slices it client-side.
 */
export async function fetchReferrals({ search, sort } = {}) {
  const qs = buildQueryString({ search, sort });
  const body = await authedGet(`${REFERRALS_URL}${qs}`);
  return normalizeDashboardPayload(body);
}

/**
 * Fetches a single referral by id. Handles both response shapes the API
 * may return:
 *   1) data IS the row itself: { id, name, serviceName, date, profit }
 *   2) data.referrals is an array containing the matching row
 * Returns null if no matching row can be resolved.
 */
export async function fetchReferralById(id) {
  const qs = buildQueryString({ id });
  const body = await authedGet(`${REFERRALS_URL}${qs}`);
  const data = body?.data ?? body;

  if (!data || typeof data !== "object") {
    return null;
  }

  const looksLikeSingleRow =
    !Array.isArray(data) && "id" in data && !("referrals" in data);

  if (looksLikeSingleRow) {
    return String(data.id) === String(id) ? data : null;
  }

  const list = Array.isArray(data.referrals)
    ? data.referrals
    : Array.isArray(data)
    ? data
    : [];

  const found = list.find((row) => String(row.id) === String(id));
  return found || null;
}
