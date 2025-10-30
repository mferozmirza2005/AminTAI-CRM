"use client";

import { redirect } from "next/navigation";
import React, { useState } from "react";

const Register = () => {
  const [FirstName, setFirstName] = useState("");
  const [LastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [passwd, setPasswd] = useState("");
  const [passConf, setPassConf] = useState("");
  const [message, setMessage] = useState("");

  const RegisterForm = async (
    first_name: string,
    last_name: string,
    email: string,
    password: string,
    confirm: string
  ) => {
    if (!first_name || !last_name || !email || !password || !confirm) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first_name, last_name, email, password }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Registration failed");
      }

      const data = await res.json();

      const token = data?.result?.token;
      const user = data?.result?.user;
      if (token) {
        localStorage.setItem("auth_token", token);
      }

      setMessage(`Welcome, ${user?.first_name}! Registration successful.`);
      setTimeout(() => {
        redirect("/");
      }, 1200);
    } catch (error: any) {
      setMessage(error.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center bg-app min-h-screen min-w-screen">
      <div className="flex flex-col items-center justify-between w-[550px] min-h-[550px] my-12 bg-surface rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold mt-8 mb-6">Register</h1>

        <div className="flex flex-col w-full mb-4">
          <div className="flex justify-between items-center">
            <div className="w-50">
              <label className="text-sm font-medium mb-1">First Name</label>
              <input
                className="border-2 w-50 border-app text-app mb-4 outline-black rounded-sm px-1 py-0.5 text-sm bg-surface"
                type="text"
                required
                onChange={(e) => setFirstName(e.target.value)}
                value={FirstName}
              />
            </div>
            <div className="w-50">
              <label className="text-sm font-medium mb-1">Last Name</label>
              <input
                className="border-2 w-50 border-app text-app mb-4 outline-black rounded-sm px-1 py-0.5 text-sm bg-surface"
                type="text"
                required
                onChange={(e) => setLastName(e.target.value)}
                value={LastName}
              />
            </div>
          </div>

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

          <label className="text-sm font-medium mb-1">Confirm Password</label>
          <input
            className="border-2 border-app text-app mb-4 outline-black rounded-sm px-3 py-2 bg-surface"
            type="password"
            required
            onChange={(e) => setPassConf(e.target.value)}
            value={passConf}
          />
        </div>

        {message && (
          <p className="text-sm text-center text-red-500 mb-2">{message}</p>
        )}

        <div className="flex flex-col w-full items-center mb-4">
          <button
            className="bg-black text-white font-medium rounded-md px-6 py-2 hover:bg-gray-800 transition-colors"
            onClick={() =>
              RegisterForm(FirstName, LastName, email, passwd, passConf)
            }
          >
            REGISTER
          </button>

          <span className="text-xs py-3">
            Already have an account?{" "}
            <a href="/login" className="text-blue-600 underline">
              Login
            </a>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Register;
