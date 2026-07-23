import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";
import "./auth.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required";
    if (!form.password) next.password = "Password is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const routeByRole = (user) => {
    const roles = user.roles ?? [];
    if (roles.includes("ROLE_ADMIN") || roles.includes("ADMIN")) return "/admin";
    if (roles.includes("ROLE_VENDOR") || roles.includes("VENDOR")) return "/vendor";
    if (roles.includes("ROLE_DELIVERY_PARTNER") || roles.includes("DELIVERY_PARTNER")) return "/delivery";
    return location.state?.from?.pathname || "/";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      navigate(routeByRole(user), { replace: true });
    } catch (err) {
      setServerError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qc-auth">
      <aside className="qc-auth-art">
        <div className="qc-auth-art-top">
          <Link to="/">
            <Logo />
          </Link>
        </div>
        <div className="qc-auth-quote">
          <h2>Fresh groceries, delivered to you.</h2>
          <p style={{ color: "rgba(255,255,255,0.75)", marginTop: 12, maxWidth: 380 }}>
            Join thousands of customers who save time shopping with QuickCart's
            trusted network of local vendors.
          </p>
          <span className="qc-auth-badge">🛡️ Trusted by 50,000+ customers</span>
        </div>
        <div />
      </aside>

      <div className="qc-auth-side">
        <div className="qc-auth-form-wrap">
          <div className="qc-auth-icon">🧺</div>
          <h1>Welcome back</h1>
          <p>Log in to continue shopping on QuickCart</p>

          {serverError && <div className="form-error-banner">{serverError}</div>}

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={update("email")}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={update("password")}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="qc-row-fields">
              <label>
                <input type="checkbox" /> Remember me
              </label>
              <Link to="/forgot-password" style={{ color: "var(--forest-700)", fontWeight: 700 }}>
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? "Logging in…" : "Login"}
            </button>
          </form>

          <div className="qc-auth-switch">
            New to QuickCart? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
