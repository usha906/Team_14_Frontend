import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";
import "./auth.css";

const PHONE_RE = /^[6-9]\d{9}$/;
const PASSWORD_RE = /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z]).+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get("role") === "VENDOR" ? "VENDOR" : "CUSTOMER");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    businessName: "",
    businessAddress: "",
    gstNumber: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email";
    if (form.password.length < 8 || !PASSWORD_RE.test(form.password)) {
      next.password = "Min 8 characters, with upper, lower & a digit";
    }
    if (!PHONE_RE.test(form.phone)) next.phone = "Enter a valid 10-digit number";
    if (role === "VENDOR" && !form.businessName.trim()) {
      next.businessName = "Business name is required";
    }
    if (!agreed) next.agreed = "You must accept the terms to continue";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    setSuccessMsg("");
    if (!validate()) return;

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
      phone: form.phone,
      role,
      ...(role === "VENDOR"
        ? {
            businessName: form.businessName.trim(),
            businessAddress: form.businessAddress.trim(),
            gstNumber: form.gstNumber.trim(),
          }
        : {}),
    };

    setSubmitting(true);
    try {
      await register(payload);
      if (role === "VENDOR") {
        setSuccessMsg(
          "Account created. Your store is pending admin approval — you'll be notified by email once it's live."
        );
      } else if (role === "DELIVERY_PARTNER") {
        setSuccessMsg("Delivery partner account created! Redirecting to login…");
        setTimeout(() => navigate("/login"), 1200);
      } else {
        setSuccessMsg("Account created! Redirecting to login…");
        setTimeout(() => navigate("/login"), 1200);
      }
    } catch (err) {
      setServerError(err.message || "Could not create your account. Please try again.");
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
          <h2>Join QuickCart today.</h2>
          <p style={{ color: "rgba(255,255,255,0.75)", marginTop: 12, maxWidth: 380 }}>
            Whether you're shopping or selling, QuickCart gets fresh groceries
            moving through your neighborhood.
          </p>
          <span className="qc-auth-badge">🌿 50,000+ customers already on QuickCart</span>
        </div>
        <div />
      </aside>

      <div className="qc-auth-side">
        <div className="qc-auth-form-wrap">
          <div className="qc-auth-icon">🧺</div>
          <h1>Create your account</h1>
          <p>Join QuickCart and get fresh groceries delivered to your door</p>

          <div className="qc-role-toggle" role="tablist" aria-label="Account type" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <button
              type="button"
              className={role === "CUSTOMER" ? "active" : ""}
              onClick={() => setRole("CUSTOMER")}
            >
              Shopping
            </button>
            <button
              type="button"
              className={role === "VENDOR" ? "active" : ""}
              onClick={() => setRole("VENDOR")}
            >
              Vendor
            </button>
            <button
              type="button"
              className={role === "DELIVERY_PARTNER" ? "active" : ""}
              onClick={() => setRole("DELIVERY_PARTNER")}
            >
              Delivery
            </button>
          </div>

          {serverError && <div className="form-error-banner">{serverError}</div>}
          {successMsg && (
            <div className="form-error-banner" style={{ background: "var(--forest-100)", color: "var(--forest-900)" }}>
              {successMsg}
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="fullName">Full name</label>
              <input id="fullName" value={form.fullName} onChange={update("fullName")} placeholder="Jane Cooper" />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="field">
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="name@example.com" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input id="phone" value={form.phone} onChange={update("phone")} placeholder="98765 43210" maxLength={10} />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={form.password} onChange={update("password")} placeholder="••••••••" />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            {role === "VENDOR" && (
              <div className="qc-vendor-fields">
                <div className="field">
                  <label htmlFor="businessName">Business / store name</label>
                  <input
                    id="businessName"
                    value={form.businessName}
                    onChange={update("businessName")}
                    placeholder="Fresh Mart"
                  />
                  {errors.businessName && <span className="field-error">{errors.businessName}</span>}
                </div>
                <div className="field">
                  <label htmlFor="businessAddress">Business address</label>
                  <input
                    id="businessAddress"
                    value={form.businessAddress}
                    onChange={update("businessAddress")}
                    placeholder="Shop no, street, city"
                  />
                </div>
                <div className="field">
                  <label htmlFor="gstNumber">GST number (optional)</label>
                  <input id="gstNumber" value={form.gstNumber} onChange={update("gstNumber")} placeholder="22AAAAA0000A1Z5" />
                </div>
              </div>
            )}

            <div className="qc-row-fields" style={{ alignItems: "flex-start" }}>
              <label>
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                I agree to the Terms of Service and Privacy Policy
              </label>
            </div>
            {errors.agreed && <span className="field-error" style={{ display: "block", marginTop: -12, marginBottom: 14 }}>{errors.agreed}</span>}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <div className="qc-auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
