import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { account } from "../../services/appwrite";

import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaUsers,
  FaBookOpen,
  FaGraduationCap,
} from "react-icons/fa";

function Login() {
  const navigate = useNavigate();
  useEffect(() => {
    async function checkSession() {
      try {
        await account.get();
        navigate("/dashboard");
      } catch {
        // Not logged in, stay on login page
      }
    }
  
    checkSession();
  }, [navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

    async function handleLogin(e) {
      e.preventDefault();
    
      setLoading(true);
      setError("");
    
      try {
        // If already logged in, go straight to dashboard
        try {
          await account.get();
          navigate("/dashboard");
          return;
        } catch {
          // No active session, continue with login
        }
    
        await account.createEmailPasswordSession(email, password);
    
        navigate("/dashboard");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-5 lg:p-8">

      <div className="mx-auto flex min-h-[92vh] max-w-7xl overflow-hidden rounded-[36px] bg-white dark:bg-slate-800 shadow-2xl">

        {/* ================= LEFT SIDE ================= */}

        {/* ================= LEFT SIDE ================= */}

        <div className="relative hidden w-1/2 overflow-hidden lg:flex">

          {/* Hero Image */}

          <img
            src="/login-hero.png"
            alt="SkillBridge Hero"
            className="h-full w-full object-fill"
          />

          {/* Bottom Stats */}

          <div className="absolute bottom-0 left-0 right-0 z-20 p-8">

            <div className="grid grid-cols-3 gap-4">

              {/* Card 1 */}

              <div className="rounded-[28px] border border-white/20 bg-white/10 dark:bg-white/5 p-6 backdrop-blur-2xl shadow-2xl transition-all duration-300 hover:scale-105">

                <FaUsers className="mb-3 text-3xl text-white" />

                <h2 className="text-3xl font-bold text-black">

                  2,500+

                </h2>

                <p className="mt-1 text-sm text-black/90">

                  Active Students

                </p>

              </div>

              {/* Card 2 */}

              <div className="rounded-[28px] border border-white/20 bg-white/10 dark:bg-white/5 p-6 backdrop-blur-2xl shadow-2xl transition-all duration-300 hover:scale-105">

                <FaBookOpen className="mb-3 text-3xl text-white" />

                <h2 className="text-3xl font-bold text-black">

                  120+

                </h2>

                <p className="mt-1 text-sm text-black/90">

                  Skills Shared

                </p>

              </div>

              {/* Card 3 */}

              <div className="rounded-[28px] border border-white/20 bg-white/10 dark:bg-white/5 p-6 backdrop-blur-2xl shadow-2xl transition-all duration-300 hover:scale-105">

                <FaGraduationCap className="mb-3 text-3xl text-white" />

                <h2 className="text-3xl font-bold text-black">

                  98%

                </h2>

                <p className="mt-1 text-sm text-black/90">

                  Success Rate

                </p>

              </div>

            </div>

          </div>

        </div>

        {/* ================= RIGHT SIDE ================= */}

        <div className="flex flex-1 items-center justify-center bg-white dark:bg-slate-800 px-8 py-12">

          {/* ================= RIGHT SIDE ================= */}

          <div className="flex flex-1 items-center justify-center bg-white dark:bg-slate-800 px-12 py-12">

            <div className="w-full max-w-md">

              {/* Heading */}

              <div className="mb-10">

                <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">

                  Welcome Back 👋

                </h1>

                <p className="mt-2 text-slate-500 dark:text-slate-400">

                  Sign in to continue to SkillBridge

                </p>

              </div>

              <form
                onSubmit={handleLogin}
                className="space-y-6"
              >

                {/* Email */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">

                    Email Address

                  </label>

                  <div className="flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 transition focus-within:border-cyan-500">

                    <FaEnvelope className="text-slate-400 dark:text-slate-500" />

                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-transparent px-4 py-4 outline-none"
                    />

                  </div>

                </div>

                {/* Password */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">

                    Password

                  </label>

                  <div className="flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 transition focus-within:border-cyan-500">

                    <FaLock className="text-slate-400 dark:text-slate-500" />

                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent px-4 py-4 outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <FaEyeSlash className="text-slate-500 dark:text-slate-400" />
                      ) : (
                        <FaEye className="text-slate-500 dark:text-slate-400" />
                      )}
                    </button>

                  </div>

                </div>

                {/* Remember */}

                <div className="flex items-center justify-between">

                  <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">

                    <input type="checkbox" />

                    Remember Me

                  </label>

                  <button
                    type="button"
                    className="text-sm font-semibold text-cyan-600 hover:text-cyan-700"
                  >

                    Forgot Password?

                  </button>

                </div>

                {/* Error */}

                {error && (

                  <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-500/10 p-4 text-sm text-red-600">

                    {error}

                  </div>

                )}

                {/* Login */}

                <button
                  disabled={loading}
                  className="w-full rounded-2xl bg-linear-to-r from-cyan-500 to-blue-600 py-4 text-lg font-semibold text-white shadow-lg transition duration-300 hover:scale-[1.02]"
                >

                  {loading ? "Signing In..." : "Sign In"}

                </button>

                {/* Divider */}

                <div className="flex items-center gap-4">

                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>

                  <span className="text-sm text-slate-400 dark:text-slate-500">

                    OR

                  </span>

                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700"></div>

                </div>

                {/* Google */}

                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 py-4 font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-700/60"
                >

                  <FaGoogle className="text-red-500" />

                  Continue with Google

                </button>

                {/* Register */}

                <p className="text-center text-slate-500 dark:text-slate-400">

                  Don't have an account?

                  <Link
                    to="/register"
                    className="ml-2 font-semibold text-cyan-600 hover:text-cyan-700"
                  >

                    Create Account

                  </Link>

                </p>

              </form>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;