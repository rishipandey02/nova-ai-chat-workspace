import React, { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

const Login = () => {
  const [showLogin, setShowLogin] = useState(true);

  const loginWithGoogle = () => {
    window.location.href =
      `${import.meta.env.VITE_API_URL}/api/auth/google`;
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#050505] text-white">
      <div className="relative flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-10">

        {/* Background glow */}
        <div className="pointer-events-none absolute left-[-15%] top-[-20%] h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[140px]" />

        <div className="pointer-events-none absolute bottom-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-blue-600/15 blur-[140px]" />

        {/* Main Card */}
        <div className="relative flex min-h-[620px] w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-zinc-950/80 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl">

          {/* Left — NOVA */}
          <section
            className={`
              relative hidden w-1/2 overflow-hidden
              lg:flex
              flex-col justify-between
              border-r border-white/10
              bg-gradient-to-br from-violet-950/40
              via-zinc-950 to-blue-950/30
              p-12
              transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)]
              ${showLogin ? "translate-x-0" : "translate-x-full"}
            `}
          >
            {/* Decorative grid */}
            <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:40px_40px]" />

            {/* Logo */}
            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/20">
                  <Sparkles size={21} />
                </div>

                <div>
                  <h1 className="text-xl font-bold tracking-tight">
                    NOVA
                  </h1>

                  <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-500">
                    AI Workspace
                  </p>
                </div>
              </div>
            </div>

            {/* Main branding */}
            <div className="relative z-10 max-w-lg">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-violet-400">
                Think. Explore. Create.
              </p>

              <h2 className="text-5xl font-semibold leading-[1.05] tracking-[-0.04em] xl:text-6xl">
                Your ideas,
                <br />
                <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
                  amplified.
                </span>
              </h2>

              <p className="mt-7 max-w-md text-sm leading-7 text-zinc-400">
                NOVA is your intelligent AI workspace for
                research, conversations, document analysis,
                image understanding, and creative thinking.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  "AI Conversations",
                  "Web Research",
                  "Image Analysis",
                  "PDF Intelligence",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-400"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="relative z-10 flex items-center justify-between text-xs text-zinc-600">
              <span>Intelligence, in one workspace.</span>
              <span>© NOVA</span>
            </div>
          </section>

          {/* Right — Login */}
          <section
            className={`
              flex w-full flex-col justify-center
              bg-white/[0.015] p-7 sm:p-10 lg:w-1/2 lg:p-16
              transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)]
              ${showLogin ? "translate-x-0" : "-translate-x-full"}
            `}
          >
            {/* Mobile NOVA logo */}
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500">
                <Sparkles size={19} />
              </div>

              <div>
                <h1 className="font-bold">NOVA</h1>
                <p className="text-[9px] uppercase tracking-[0.25em] text-zinc-500">
                  AI Workspace
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-md">

              {/* Heading */}
              <div className="mb-10">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
                  Welcome back
                </p>

                <h2 className="text-4xl font-semibold tracking-tight text-white">
                  Continue to NOVA
                </h2>

                <p className="mt-3 text-sm leading-6 text-zinc-500">
                  Sign in to continue your AI workspace.
                </p>
              </div>

              {/* Google */}
              <button
                type="button"
                onClick={loginWithGoogle}
                className="
                  group flex w-full items-center justify-between
                  rounded-2xl border border-white/10
                  bg-white px-5 py-4
                  text-sm font-semibold text-black
                  shadow-xl shadow-black/20
                  transition-all duration-300
                  hover:-translate-y-0.5
                  hover:bg-zinc-100
                  hover:shadow-2xl
                  cursor-pointer
                "
              >
                <span className="flex items-center gap-3">
                  <img
                    src="https://www.svgrepo.com/show/475656/google-color.svg"
                    alt="Google"
                    className="h-5 w-5"
                  />

                  Continue with Google
                </span>

                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              {/* Divider */}
              <div className="my-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/10" />

                <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                  Secure authentication
                </span>

                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* Feature cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <p className="text-xs font-medium text-zinc-300">
                    Private workspace
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-zinc-600">
                    Your conversations stay connected to your account.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <p className="text-xs font-medium text-zinc-300">
                    One workspace
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-zinc-600">
                    Chat, research, images and documents together.
                  </p>
                </div>
              </div>

              <p className="mt-8 text-center text-[11px] leading-5 text-zinc-600">
                By continuing, you agree to use NOVA responsibly.
              </p>
            </div>
          </section>

          {/* Sliding Toggle */}
          <button
            type="button"
            onClick={() => setShowLogin((value) => !value)}
            aria-label="Toggle NOVA and login panels"
            className="
              absolute left-1/2 top-1/2 z-30
              hidden h-12 w-12
              -translate-x-1/2 -translate-y-1/2
              items-center justify-center
              rounded-full
              border border-white/15
              bg-zinc-900
              text-zinc-300
              shadow-xl shadow-black/30
              transition-all duration-300
              hover:scale-110
              hover:border-violet-400/40
              hover:text-white
              lg:flex
            "
          >
            <ArrowRight
              size={18}
              className={`
                transition-transform duration-500
                ${showLogin ? "" : "rotate-180"}
              `}
            />
          </button>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setShowLogin((value) => !value)}
            className="
              absolute bottom-5 left-1/2 z-30
              flex -translate-x-1/2
              items-center gap-2
              rounded-full
              border border-white/10
              bg-zinc-900/90
              px-4 py-2
              text-[10px]
              uppercase
              tracking-[0.2em]
              text-zinc-500
              lg:hidden
            "
          >
            <span>NOVA</span>
            <ArrowRight
              size={13}
              className={`
                transition-transform duration-500
                ${showLogin ? "" : "rotate-180"}
              `}
            />
            <span>LOGIN</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;