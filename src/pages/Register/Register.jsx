import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";


import {
  account,
  databases,
  DATABASE_ID,
  USERS_TABLE_ID,
} from "../../services/appwrite";

import { ID } from "appwrite";
import { useToast } from "../../components/common/Toast";

import {
  FaUser,
  FaUserCircle,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaUsers,
  FaLightbulb,
  FaBrain,
  FaRocket,
} from "react-icons/fa";

function Register() {

  const navigate = useNavigate();
  const toast = useToast();

  const [fullName, setFullName] = useState("");

  const [username, setUsername] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [faculty, setFaculty] = useState("");

  const [department, setDepartment] = useState("");

  const [level, setLevel] = useState("");

  const [hostel, setHostel] = useState("");

  async function handleRegister(e) {

    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {

      setError("Passwords do not match.");

      return;

    }

    setLoading(true);

    try {

      const authAccount = await account.create(

        ID.unique(),

        email,

        password,

        fullName

      );
      await databases.createDocument(
        DATABASE_ID,
        USERS_TABLE_ID,
        ID.unique(),
        {
          ownerId: authAccount.$id,
          fullName,
          email,
          faculty,
          department,
          level,
          hostel,
          bio: "",
          avatar: "",
          skills: "",
        }
      );

      await account.createEmailPasswordSession(

        email,

        password

      );

      navigate("/dashboard");

    }

    catch (err) {
      console.error("Registration Error:", err);
      toast.error(err.message || "Something went wrong while creating your account.");
      setError(err.message);
    }

    setLoading(false);

  }

  return (

    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-5 lg:p-8">

      <div className="mx-auto flex min-h-[92vh] max-w-7xl overflow-hidden rounded-[36px] bg-white dark:bg-slate-800 shadow-2xl">

        {/* ================= LEFT SIDE ================= */}

        <div className="relative hidden w-1/2 items-center justify-center overflow-hidden lg:flex">

    {/* Hero */}

    <img
        src="/register-hero.png"
        alt="Register Hero"
        className="h-full w-full object-fill"
    />

    {/* Bottom Glass Card */}

    <div className="absolute bottom-8 left-8 right-8 z-20">

        <div className="rounded-[30px] border border-white/20 bg-white/15 dark:bg-white/10 backdrop-blur-2xl shadow-2xl px-8 py-7">

            <div className="grid grid-cols-4 gap-6">

                {/* Connect */}

                <div className="flex flex-col items-center text-center">

                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">

                        <FaUsers className="text-emerald-500 text-xl"/>

                    </div>

                    <h3 className="font-bold text-slate-800 dark:text-slate-100">

                        Connect

                    </h3>

                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">

                        with students

                    </p>

                </div>

                {/* Share */}

                <div className="flex flex-col items-center text-center">

                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-100">

                        <FaLightbulb className="text-yellow-500 text-xl"/>

                    </div>

                    <h3 className="font-bold text-slate-800 dark:text-slate-100">

                        Share

                    </h3>

                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">

                        your skills

                    </p>

                </div>

                {/* Learn */}

                <div className="flex flex-col items-center text-center">

                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100">

                        <FaBrain className="text-violet-500 text-xl"/>

                    </div>

                    <h3 className="font-bold text-slate-800 dark:text-slate-100">

                        Learn

                    </h3>

                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">

                        from others

                    </p>

                </div>

                {/* Grow */}

                <div className="flex flex-col items-center text-center">

                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100">

                        <FaRocket className="text-cyan-500 text-xl"/>

                    </div>

                    <h3 className="font-bold text-slate-800 dark:text-slate-100">

                        Grow

                    </h3>

                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">

                        together

                    </p>

                </div>

            </div>

        </div>

    </div>

</div>

        {/* ================= RIGHT SIDE ================= */}

<div className="flex flex-1 justify-center overflow-y-auto bg-white dark:bg-slate-800 px-10 py-10">

  <div className="w-full max-w-xl">

    {/* Logo */}

    <img
      src="/logo.svg"
      alt="SkillBridge"
      className="mb-8 h-12"
    />

    {/* Heading */}

    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">

      Create Your Account 👋

    </h1>

    <p className="mt-3 mb-10 text-lg text-slate-500 dark:text-slate-400">

      Start your journey with SkillBridge

    </p>

    <form
      onSubmit={handleRegister}
      className="space-y-7"
    >

      {/* Row 1 */}

      <div className="grid grid-cols-2 gap-6">

        {/* Full Name */}

        <div>

          <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

            Full Name

          </label>

          <div className="flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 px-5">

            <FaUser className="text-slate-400 dark:text-slate-500"/>

            <input

              type="text"

              placeholder="Enter your full name"

              value={fullName}

              onChange={(e)=>setFullName(e.target.value)}

              className="w-full px-4 py-4 outline-none"

            />

          </div>

        </div>

        {/* Email */}

        <div>

          <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

            Email Address

          </label>

          <div className="flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 px-5">

            <FaEnvelope className="text-slate-400 dark:text-slate-500"/>

            <input

              type="email"

              placeholder="Enter your email"

              value={email}

              onChange={(e)=>setEmail(e.target.value)}

              className="w-full px-4 py-4 outline-none"

            />

          </div>

        </div>

      </div>

      {/* Row 2 */}

      <div className="grid grid-cols-2 gap-6">

        {/* Faculty */}

        <div>

          <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

            Faculty

          </label>

          <input
            type="text"
            value={faculty}
            onChange={(e) => setFaculty(e.target.value)}
            placeholder="e.g. Faculty of Science"
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 px-5 py-4 outline-none transition focus:border-cyan-500"
          />

        </div>

        {/* Department */}

        <div>

          <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

            Department

          </label>

          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Computer Science"
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 px-5 py-4 outline-none transition focus:border-cyan-500"
          />

        </div>

      </div>
           {/* Row 3 */}

      <div className="grid grid-cols-2 gap-6">

        {/* Level */}

        <div>

          <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

            Level

          </label>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 px-5 py-4 outline-none transition focus:border-cyan-500"
          >

            <option value="">Select your level</option>

            <option>100 Level</option>

            <option>200 Level</option>

            <option>300 Level</option>

            <option>400 Level</option>

            <option>500 Level</option>

          </select>

        </div>

        {/* Hostel */}

        <div>

          <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

            Hostel / Location (Optional)

          </label>

          <input

            type="text"

            value={hostel}

            onChange={(e) => setHostel(e.target.value)}

            placeholder="e.g. Hostel A, Block 12"

            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 px-5 py-4 outline-none transition focus:border-cyan-500"

          />

        </div>

      </div>

      {/* Password */}

      <div>

        <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

          Password

        </label>

        <div className="flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 px-5">

          <FaLock className="text-slate-400 dark:text-slate-500"/>

          <input

            type={showPassword ? "text" : "password"}

            placeholder="Create a strong password"

            value={password}

            onChange={(e)=>setPassword(e.target.value)}

            className="w-full px-4 py-4 outline-none"

          />

          <button

            type="button"

            onClick={() => setShowPassword(!showPassword)}

          >

            {showPassword ? (

              <FaEyeSlash className="text-slate-500 dark:text-slate-400"/>

            ) : (

              <FaEye className="text-slate-500 dark:text-slate-400"/>

            )}

          </button>

        </div>

      </div>

      {/* Confirm Password */}

      <div>

        <label className="mb-2 block font-semibold text-slate-700 dark:text-slate-200">

          Confirm Password

        </label>

        <div className="flex items-center rounded-2xl border border-slate-200 dark:border-slate-700 px-5">

          <FaLock className="text-slate-400 dark:text-slate-500"/>

          <input

            type={showConfirmPassword ? "text" : "password"}

            placeholder="Confirm your password"

            value={confirmPassword}

            onChange={(e)=>setConfirmPassword(e.target.value)}

            className="w-full px-4 py-4 outline-none"

          />

          <button

            type="button"

            onClick={() => setShowConfirmPassword(!showConfirmPassword)}

          >

            {showConfirmPassword ? (

              <FaEyeSlash className="text-slate-500 dark:text-slate-400"/>

            ) : (

              <FaEye className="text-slate-500 dark:text-slate-400"/>

            )}

          </button>

        </div>

      </div>

      {/* Profile Picture */}

      <div>

        <label className="mb-3 block font-semibold text-slate-700 dark:text-slate-200">

          Profile Picture (Optional)

        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 px-6 py-5 transition hover:border-cyan-500">

          <div>

            <h3 className="font-semibold text-slate-800 dark:text-slate-100">

              Upload a profile picture

            </h3>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">

              JPG, PNG or GIF • Max 2MB

            </p>

          </div>

          <span className="rounded-xl border border-slate-300 dark:border-slate-600 px-5 py-2 font-medium">

            Browse

          </span>

          <input

            type="file"

            accept="image/*"

            className="hidden"

          />

        </label>

      </div>

      {error && (

        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-500/10 p-4 text-red-600">

          {error}

        </div>

      )}
      {/* Terms */}

      <div className="flex items-start gap-3">

        <input
          type="checkbox"
          required
          className="mt-1 h-5 w-5 rounded accent-emerald-500"
        />

        <p className="text-sm text-slate-600 dark:text-slate-300">

          I agree to the{" "}

          <button
            type="button"
            className="font-semibold text-emerald-500 hover:text-emerald-600"
          >
            Terms of Service
          </button>

          {" "}and{" "}

          <button
            type="button"
            className="font-semibold text-emerald-500 hover:text-emerald-600"
          >
            Privacy Policy
          </button>

        </p>

      </div>

      {/* Create Account */}

      <button
        type="submit"
        disabled={loading}
        className="group flex w-full items-center justify-center rounded-2xl bg-linear-to-r from-emerald-500 to-cyan-500 py-4 text-lg font-semibold text-white shadow-xl transition duration-300 hover:scale-[1.02]"
      >

        {loading ? "Creating Account..." : "Create Account"}

        <span className="ml-4 flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-slate-800 text-xl text-emerald-500 transition duration-300 group-hover:translate-x-1">

          →

        </span>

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

      {/* Login */}

      <p className="pt-2 text-center text-slate-500 dark:text-slate-400">

        Already have an account?

        <Link
          to="/"
          className="ml-2 font-semibold text-emerald-500 hover:text-emerald-600"
        >

          Sign In

        </Link>

      </p>

    </form>

  </div>

</div>

      </div>

    </div>

  );

}

export default Register;