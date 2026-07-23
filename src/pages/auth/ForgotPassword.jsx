import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../../api/authApi";
import Logo from "../../components/Logo";
import "./auth.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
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
          <h2>Forgot your password?</h2>
          <p style={{ color: "rgba(255,255,255,0.75)", marginTop: 12, maxWidth: 380 }}>
            No problem — we'll send you a reset link so you're back to shopping
            in under a minute.
          </p>
        </div>
        <div />
      </aside>

      <div className="qc-auth-side">
        <div className="qc-auth-form-wrap">
          <div className="qc-auth-icon">🔑</div>
          <h1>Reset your password</h1>
          <p>Enter the email linked to your account</p>

          {error && <div className="form-error-banner">{error}</div>}

          {sent ? (
            <div className="form-error-banner" style={{ background: "var(--forest-100)", color: "var(--forest-900)" }}>
              If an account exists for {email}, a reset link is on its way.
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <div className="field">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? "Sending…" : "Send reset link"}
              </button>
            </form>
          )}

          <div className="qc-auth-switch">
            <Link to="/login">← Back to login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
