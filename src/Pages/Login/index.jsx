import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import logo from "../../assets/Logo.png";

const DEMO_ACCOUNTS = [
  { username: "admin",    password: "admin123", role: "admin",    label: "Admin",    sub: "Full system access" },
  { username: "employee", password: "emp123",   role: "employee", label: "Employee", sub: "Standard access" },
];

export function Login() {
  const [showPassword, setShowPassword]   = useState(false);
  const [isLoading, setIsLoading]         = useState(false);
  const [error, setError]                 = useState("");
  const navigate = useNavigate();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const fillDemo = (account) => {
    setValue("username", account.username);
    setValue("password", account.password);
    setError("");
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError("");
    await new Promise((r) => setTimeout(r, 900));

    const match = DEMO_ACCOUNTS.find(
      (a) => a.username === data.username.toLowerCase() && a.password === data.password
    );

    if (!match) {
      setIsLoading(false);
      setError("Invalid username or password.");
      return;
    }

    navigate(match.role === "admin" ? "/admin/dashboard" : "/dashboard");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .lp-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        @media (max-width: 860px) {
          .lp-root { grid-template-columns: 1fr; }
          .lp-left { display: none !important; }
        }

        /* ── LEFT PANEL ── */
        .lp-left {
          background: #0f1923;
          display: flex;
          flex-direction: column;
          padding: 48px;
          position: relative;
          overflow: hidden;
        }

        .lp-left-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 80%, rgba(84,182,195,0.12) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 80% 10%, rgba(29,71,113,0.4) 0%, transparent 60%);
        }

        .lp-left-lines {
          position: absolute;
          inset: 0;
          opacity: 0.04;
          background-image:
            repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 80px),
            repeating-linear-gradient(0deg,  #fff 0px, #fff 1px, transparent 1px, transparent 80px);
        }

        .lp-brand {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .lp-brand img {
          height: 32px;
          filter: brightness(0) invert(1);
          opacity: 0.95;
        }

        .lp-brand-name {
          font-size: 18px;
          font-weight: 600;
          color: #fff;
          letter-spacing: -0.02em;
        }

        .lp-left-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          z-index: 1;
        }

        .lp-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(84,182,195,0.12);
          border: 1px solid rgba(84,182,195,0.25);
          border-radius: 100px;
          padding: 5px 12px;
          font-size: 11px;
          font-weight: 500;
          color: #54B6C3;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 28px;
          width: fit-content;
        }

        .lp-pill-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: #54B6C3;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.8); }
        }

        .lp-headline {
          font-size: clamp(2rem, 2.8vw, 2.6rem);
          font-weight: 600;
          color: #fff;
          line-height: 1.15;
          letter-spacing: -0.03em;
          margin-bottom: 20px;
        }

        .lp-headline span { color: #54B6C3; }

        .lp-desc {
          font-size: 14px;
          font-weight: 300;
          color: rgba(255,255,255,0.45);
          line-height: 1.75;
          max-width: 320px;
          margin-bottom: 48px;
        }

        .lp-stats {
          display: flex;
          gap: 0;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          overflow: hidden;
          width: fit-content;
        }

        .lp-stat {
          padding: 18px 28px;
          border-right: 1px solid rgba(255,255,255,0.08);
        }

        .lp-stat:last-child { border-right: none; }

        .lp-stat-n {
          font-size: 22px;
          font-weight: 600;
          color: #fff;
          letter-spacing: -0.02em;
        }

        .lp-stat-l {
          font-size: 11px;
          color: rgba(255,255,255,0.35);
          margin-top: 3px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .lp-left-footer {
          position: relative;
          z-index: 1;
          font-size: 12px;
          color: rgba(255,255,255,0.2);
        }

        /* ── RIGHT PANEL ── */
        .lp-right {
          background: #f7f6f2;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
        }

        .lp-form-wrap {
          width: 100%;
          max-width: 380px;
        }

        .lp-form-header {
          margin-bottom: 36px;
        }

        .lp-form-title {
          font-size: 26px;
          font-weight: 600;
          color: #111318;
          letter-spacing: -0.02em;
          margin-bottom: 6px;
        }

        .lp-form-sub {
          font-size: 14px;
          color: #8f8d88;
          font-weight: 400;
        }

        /* Demo accounts */
        .lp-demo-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #aaa9a3;
          margin-bottom: 10px;
        }

        .lp-demo-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 24px;
        }

        .lp-demo-card {
          background: #fff;
          border: 1.5px solid #e8e6e0;
          border-radius: 10px;
          padding: 12px 14px;
          cursor: pointer;
          transition: border-color 0.15s, box-shadow 0.15s;
          text-align: left;
        }

        .lp-demo-card:hover {
          border-color: #1D4771;
          box-shadow: 0 0 0 3px rgba(29,71,113,0.07);
        }

        .lp-demo-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 4px;
        }

        .lp-demo-card-name {
          font-size: 13px;
          font-weight: 600;
          color: #111318;
        }

        .lp-demo-card-badge {
          font-size: 10px;
          font-weight: 500;
          padding: 2px 7px;
          border-radius: 100px;
          letter-spacing: 0.04em;
        }

        .lp-badge-admin {
          background: rgba(29,71,113,0.1);
          color: #1D4771;
        }

        .lp-badge-emp {
          background: rgba(84,182,195,0.12);
          color: #2a8f9c;
        }

        .lp-demo-card-creds {
          font-size: 11px;
          color: #aaa9a3;
          font-family: 'Courier New', monospace;
        }

        /* Divider */
        .lp-or {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .lp-or-line { flex: 1; height: 1px; background: #e8e6e0; }

        .lp-or-text {
          font-size: 12px;
          color: #ccc9c2;
          font-weight: 400;
        }

        /* Form fields */
        .lp-field { margin-bottom: 14px; }

        .lp-label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: #444240;
          margin-bottom: 7px;
        }

        .lp-input-wrap { position: relative; }

        .lp-input {
          width: 100%;
          height: 46px;
          background: #fff;
          border: 1.5px solid #e8e6e0;
          border-radius: 10px;
          padding: 0 16px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          color: #111318;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }

        .lp-input::placeholder { color: #ccc9c2; }

        .lp-input:focus {
          border-color: #1D4771;
          box-shadow: 0 0 0 3px rgba(29,71,113,0.08);
        }

        .lp-input.err { border-color: #d44; }
        .lp-input-pr  { padding-right: 46px; }

        .lp-eye {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #ccc9c2;
          display: flex;
          align-items: center;
          padding: 4px;
          transition: color 0.15s;
        }
        .lp-eye:hover { color: #444240; }

        .lp-field-err {
          font-size: 12px;
          color: #c0392b;
          margin-top: 5px;
        }

        .lp-global-err {
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 13px;
          color: #b91c1c;
          margin-bottom: 16px;
        }

        /* Submit */
        .lp-submit {
          width: 100%;
          height: 48px;
          background: #1D4771;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          letter-spacing: -0.01em;
          transition: background 0.15s, transform 0.1s;
        }

        .lp-submit:hover:not(:disabled) { background: #163858; }
        .lp-submit:active:not(:disabled) { transform: scale(0.99); }
        .lp-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .lp-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.65s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .lp-footer {
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px solid #e8e6e0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: #aaa9a3;
        }

        .lp-footer a { color: #1D4771; text-decoration: none; font-weight: 500; }
        .lp-footer a:hover { text-decoration: underline; }
      `}</style>

      <div className="lp-root">

        {/* ── LEFT ── */}
        <div className="lp-left">
          <div className="lp-left-bg" />
          <div className="lp-left-lines" />

          <div className="lp-brand">
            <img src={logo} alt="Nile Wash" />
            <span className="lp-brand-name">Nile Wash</span>
          </div>

          <div className="lp-left-body">
            <div className="lp-pill">
              <span className="lp-pill-dot" />
              Operations Portal
            </div>

            <h1 className="lp-headline">
              Run your laundry<br />
              business <span>smarter.</span>
            </h1>

            <p className="lp-desc">
              Manage orders, track pickups, handle cash flow and reports — all from one clean dashboard.
            </p>
          </div>

          <div className="lp-left-footer">© 2026 Nile Wash</div>
        </div>

        {/* ── RIGHT ── */}
        <div className="lp-right">
          <div className="lp-form-wrap">

            <div className="lp-form-header">
              <h2 className="lp-form-title">Sign in to your account</h2>
              <p className="lp-form-sub">Enter your credentials or use a demo account below</p>
            </div>

            {/* Demo cards */}
            <p className="lp-demo-label">Demo accounts</p>
            <div className="lp-demo-grid">
              {DEMO_ACCOUNTS.map((a) => (
                <button key={a.username} type="button" className="lp-demo-card" onClick={() => fillDemo(a)}>
                  <div className="lp-demo-card-top">
                    <span className="lp-demo-card-name">{a.label}</span>
                    <span className={`lp-demo-card-badge ${a.role === "admin" ? "lp-badge-admin" : "lp-badge-emp"}`}>
                      {a.role}
                    </span>
                  </div>
                  <div className="lp-demo-card-creds">{a.username} / {a.password}</div>
                </button>
              ))}
            </div>

            <div className="lp-or">
              <div className="lp-or-line" />
              <span className="lp-or-text">or sign in manually</span>
              <div className="lp-or-line" />
            </div>

            {error && <div className="lp-global-err">{error}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="lp-field">
                <label htmlFor="username" className="lp-label">Username</label>
                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  className={`lp-input${errors.username ? " err" : ""}`}
                  {...register("username", {
                    required: "Username is required",
                    minLength: { value: 3, message: "At least 3 characters" },
                  })}
                />
                {errors.username && <p className="lp-field-err">{errors.username.message}</p>}
              </div>

              <div className="lp-field">
                <label htmlFor="password" className="lp-label">Password</label>
                <div className="lp-input-wrap">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className={`lp-input lp-input-pr${errors.password ? " err" : ""}`}
                    {...register("password", {
                      required: "Password is required",
                      minLength: { value: 6, message: "At least 6 characters" },
                    })}
                  />
                  <button
                    type="button"
                    className="lp-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="lp-field-err">{errors.password.message}</p>}
              </div>

              <button type="submit" className="lp-submit" disabled={isLoading}>
                {isLoading
                  ? <><span className="lp-spinner" /> Signing in…</>
                  : "Sign in"
                }
              </button>
            </form>

            <div className="lp-footer">
              <span>Need access? <a href="#">Contact admin</a></span>
              <span>© 2026 Nile Wash</span>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}