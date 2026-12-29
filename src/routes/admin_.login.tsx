import { useState, type FormEvent } from "react";
import { createFileRoute, Link, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, Lock, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/site/Nav";
import { aBtn, AField, aInput } from "@/components/admin/kit";
import { getAdminSessionFn, loginAdminFn, sanitizeAdminRedirect } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin_/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const next = sanitizeAdminRedirect(search["redirect"]);
    return next !== "/admin" ? { redirect: next } : {};
  },
  beforeLoad: async () => {
    const session = await getAdminSessionFn();
    if (session.authenticated) {
      throw redirect({ to: "/admin" });
    }
    return { configured: session.configured };
  },
  head: () => ({
    meta: [
      { title: "Admin Login — Scale Flow" },
      { name: "description", content: "Sign in to Scale Flow administration." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { configured } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginAdminFn({ data: { email, password } });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      await router.invalidate();
      const target = sanitizeAdminRedirect(search.redirect);
      await navigate({ to: target as "/admin" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-slate-900 [--gold:oklch(0.55_0.11_65)]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 flex items-center justify-between gap-2">
          <Logo theme="light" className="text-slate-900" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <Lock className="h-3 w-3" /> Admin
          </span>
        </div>

        <h1 className="font-display text-3xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your administrator email and password to manage Scale Flow.
        </p>

        {!configured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p>
              Admin credentials are not configured yet on this server. Add{" "}
              <code className="font-mono font-semibold">ADMIN_EMAIL</code>,{" "}
              <code className="font-mono font-semibold">ADMIN_PASSWORD</code>, and{" "}
              <code className="font-mono font-semibold">ADMIN_SESSION_SECRET</code> to your hosting
              environment.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <AField label="Email ID">
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@joinscaleflow.in"
              className={aInput}
              disabled={submitting || !configured}
            />
          </AField>

          <AField label="Password">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your admin password"
                className={aInput + " pr-10"}
                disabled={submitting || !configured}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </AField>

          <button
            type="submit"
            disabled={submitting || !configured}
            className={aBtn + " w-full py-2.5"}
          >
            {submitting ? "Signing in…" : "Sign in to Admin"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
