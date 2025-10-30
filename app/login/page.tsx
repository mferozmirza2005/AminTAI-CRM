"use client";

import React, { useState, useEffect } from "react";
import { redirect } from "next/navigation";

const Login = () => {
  const [email, setEmail] = useState("");
  const [passwd, setPasswd] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async () => {
    if (!email || !passwd) {
      setMessage("Please fill in both fields.");
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: passwd }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Invalid credentials");
      }

      const data = await res.json();

      const token = data?.result?.token;
      const user = data?.result?.user;
      if (token) {
        localStorage.setItem("auth_token", token);
      }

      setMessage(`Welcome, ${user?.first_name || "User"}!`);
      setTimeout(() => {
        redirect("/");
      }, 1200);
    } catch (error: any) {
      setMessage(error.message || "Login failed. Please try again.");
    }
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="flex items-center justify-center bg-app min-h-screen min-w-screen">
      <div className="flex flex-col items-center justify-between w-[400px] min-h-[500px] my-12 bg-surface rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold mt-8 mb-6">Login</h1>

        <div className="flex flex-col w-full mb-4">
          <label className="text-sm font-medium mb-1">Email</label>
          <input
            className="border-2 border-app text-app mb-4 outline-black rounded-sm px-3 py-2 bg-surface"
            type="email"
            required
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />

          <label className="text-sm font-medium mb-1">Password</label>
          <input
            className="border-2 border-app text-app mb-4 outline-black rounded-sm px-3 py-2 bg-surface"
            type="password"
            required
            onChange={(e) => setPasswd(e.target.value)}
            value={passwd}
          />
        </div>

        {message && (
          <p className="text-sm text-center text-red-500 mb-2">{message}</p>
        )}

        <div className="flex flex-col w-full items-center">
          <button
            className="bg-black text-white font-medium rounded-md px-6 py-2 hover:bg-gray-800 transition-colors"
            onClick={handleLogin}
          >
            LOGIN
          </button>

          <span className="text-xs py-3">
            Don’t have an account?{" "}
            <a href="/register" className="text-blue-600 underline">
              Register
            </a>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
