import React from "react";

const Login = () => {

  const loginWithGoogle = () => {

    window.open(
      "http://localhost:3000/api/auth/google",
      "_self"
    );

  };

  return (
<div className="h-screen flex items-center justify-center bg-gradient-to-br from-black via-zinc-900 to-black px-4">
  <div className="w-full max-w-sm bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl flex flex-col items-center">
    
    <h1 className="text-4xl font-bold text-white mb-8 tracking-tight">
      gyan<span className="text-zinc-400">.ai</span>
    </h1>

    <button
      onClick={loginWithGoogle}
      className="w-full flex items-center justify-center gap-3 bg-white text-black py-3 rounded-2xl font-semibold shadow-lg hover:bg-zinc-200 hover:scale-[1.02] transition-all duration-300 cursor-pointer"
    >
      <img
        src="https://www.svgrepo.com/show/475656/google-color.svg"
        alt="Google"
        className="w-5 h-5"
      />

      Continue with Google
    </button>
  </div>
</div>
  );
};

export default Login;