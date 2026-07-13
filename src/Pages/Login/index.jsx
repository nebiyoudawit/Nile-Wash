import { useState } from "react";

import { useForm } from "react-hook-form";

import { useNavigate, Link } from "react-router";

import { Eye, EyeOff, Loader2, ChevronDown, ArrowRight } from "lucide-react";

import logo from "../../assets/Logo2.png";

export function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState("");

  const [lang, setLang] = useState("English");

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);

    setError("");

    await new Promise((r) => setTimeout(r, 900));

    const username = data.username.toLowerCase();

    const password = data.password;

    let role = null;

    if (username === "admin" && password === "123456") role = "admin";
    else if (username === "emp" && password === "123456") role = "employee";

    if (!role) {
      setIsLoading(false);

      setError("Invalid username or password.");

      return;
    }

    navigate(role === "admin" ? "/admin/dashboard" : "/dashboard");
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#EEF1F8] font-sans text-[#0A0A0A]">
      {/* Organic gradient blobs */}

      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 h-[460px] w-[460px] rounded-full opacity-90 blur-[2px]"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #A8B5FF 0%, #8193F5 45%, transparent 70%)",
        }}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full opacity-80"
        style={{
          background:
            "radial-gradient(circle at 70% 70%, #C7D2FE 0%, #A5B4FC 45%, transparent 70%)",
        }}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute right-1/4 top-1/3 h-[260px] w-[260px] rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #E0E7FF 0%, transparent 70%)",
        }}
      />

      {/* Main container */}

      <div className="relative z-10 flex h-screen items-center justify-center p-3 sm:p-5">
        <div className="relative flex h-full max-h-[640px] w-full max-w-[1080px] overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_-30px_rgba(60,80,180,0.25),0_8px_24px_-12px_rgba(60,80,180,0.12)]">
          {/* Soft internal background tint on the left side */}

          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 lg:block"
            style={{
              background:
                "radial-gradient(ellipse 80% 70% at 30% 50%, #EEF2FF 0%, #FFFFFF 60%, transparent 100%)",
            }}
          />

          <div className="relative grid w-full grid-cols-1 lg:grid-cols-2">
            {/* ───── LEFT: Marketing copy ───── */}

            <div className="hidden h-full flex-col justify-between p-8 lg:flex lg:p-10">
              <div className="flex items-center gap-2.5">
                <img
                  src={logo}
                  alt="Nile Wash"
                  className="h-20 w-20 rounded-lg object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              <div className="my-6 max-w-[340px]">
                <h1 className="text-[32px] font-semibold leading-[1.15] tracking-tight text-neutral-900">
                  Spin up your laundry operations.
                </h1>

                <p className="mt-3.5 text-[14.5px] leading-[1.7] text-neutral-500">
                  Track every order, pickup and delivery in one place. Faster
                  turnaround, happier customers, cleaner books.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="relative">
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    className="appearance-none rounded-lg border border-neutral-200 bg-white py-1.5 pl-3 pr-8 text-[12px] font-medium text-neutral-700 outline-none transition hover:border-neutral-300 focus:border-indigo-400"
                  >
                    <option>English</option>

                    <option>Amharic</option>
                  </select>

                  <ChevronDown
                    size={13}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                </div>

                <div className="flex items-center gap-5 text-[13px] text-neutral-500">
                  <a href="" className="transition hover:text-neutral-900">
                    Terms
                  </a>

                  <a href="" className="transition hover:text-neutral-900">
                    Support us
                  </a>

                  <a href="" className="transition hover:text-neutral-900">
                    Contact
                  </a>
                </div>
              </div>
            </div>

            {/* ───── RIGHT: Form card ───── */}

            <div className="flex h-full flex-col justify-between p-4 sm:p-6 lg:p-8">
              <div className="w-full max-w-[380px] mx-auto">
                <header className="mb-5 mt-20">
                  <h2 className="text-[28px] font-semibold leading-tight tracking-tight text-neutral-900">
                    Sign in
                  </h2>

                  <p className="mt-1.5 text-[14px] text-neutral-500">
                    Manage your laundry operations.
                  </p>
                </header>

                {error && (
                  <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[12.5px] text-red-700">
                    {error}
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="username"
                      className="mb-1.5 block text-[13.5px] font-medium text-neutral-700"
                    >
                      Username
                    </label>

                    <input
                      id="username"
                      type="text"
                      placeholder="Enter your username"
                      autoComplete="username"
                      className={`h-11 w-full rounded-lg border bg-white px-3.5 text-[14.5px] text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 ${
                        errors.username
                          ? "border-red-400"
                          : "border-neutral-200"
                      }`}
                      {...register("username", {
                        required: "Username is required",

                        minLength: {
                          value: 3,
                          message: "At least 3 characters",
                        },
                      })}
                    />

                    {errors.username && (
                      <p className="mt-0.5 text-[12px] text-red-600">
                        {errors.username.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="text-[13.5px] font-medium text-neutral-700"
                      >
                        Password
                      </label>

                      <a
                        href="#"
                        className="text-[12px] font-medium text-neutral-500 transition hover:text-neutral-900"
                      >
                        Forgot?
                      </a>
                    </div>

                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className={`h-11 w-full rounded-lg border bg-white pl-3.5 pr-11 text-[14.5px] text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 ${
                          errors.password
                            ? "border-red-400"
                            : "border-neutral-200"
                        }`}
                        {...register("password", {
                          required: "Password is required",

                          minLength: {
                            value: 6,
                            message: "At least 6 characters",
                          },
                        })}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>

                    {errors.password && (
                      <p className="mt-0.5 text-[12px] text-red-600">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <label className="flex items-center gap-2 pt-0.5 text-[13px] text-neutral-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-neutral-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    Remember me on this device
                  </label>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-[14.5px] font-medium text-white shadow-[0_4px_14px_-4px_rgba(79,70,229,0.45)] transition hover:bg-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        Sign in
                        <ArrowRight
                          size={15}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="w-full max-w-[380px] mx-auto mb-5">
                <p className="text-right text-[13px] text-neutral-500">
                  Developed By Nebiyou Dawit
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Login;
