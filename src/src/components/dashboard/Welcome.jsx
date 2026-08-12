import { useNavigate } from "react-router-dom";

function Welcome() {
  const navigate = useNavigate();

  return (
    <section className="rounded-3xl bg-linear-to-r from-emerald-500 to-cyan-500 p-8 text-white">
      <h2 className="text-2xl font-bold">Ready to learn something new today?</h2>
      <p className="mt-2 max-w-xl text-white/90">
        Browse hundreds of skills shared by students across campus, or share your own expertise with the community.
      </p>
      <button
        onClick={() => navigate("/browse-skills")}
        className="mt-5 rounded-xl bg-white px-6 py-3 font-semibold text-emerald-600 transition hover:bg-white/90"
      >
        Browse Skills
      </button>
    </section>
  );
}

export default Welcome;
