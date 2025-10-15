"use client"

import React, { useState } from "react"

interface AuthFormProps {
  onLogin: () => void
}

export default function AuthForm({ onLogin }: AuthFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Please enter email and password.")
      return
    }

    if (!email.includes("@")) {
      setError("Invalid email format.")
      return
    }

    try {
      setLoading(true)

      // Call backend API
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()
      setLoading(false)

      if (res.ok) {
        // Save token and proceed to dashboard
        localStorage.setItem("token", data.token)
        onLogin()
      } else {
        setError(data.message || "Invalid credentials.")
      }
    } catch (err) {
      console.error(err)
      setLoading(false)
      setError("Server error. Please try again later.")
    }
  }

  return (
    <section
      className="card"
      style={{
        maxWidth: 400,
        margin: "auto",
        marginTop: "4rem",
        padding: "2rem",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        borderRadius: "12px",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>Login</h2>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field" style={{ marginBottom: "1rem" }}>
          <label>Email</label>
          <input
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "0.5rem" }}
          />
        </div>
        <div className="field" style={{ marginBottom: "1rem" }}>
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "0.5rem" }}
          />
        </div>

        {error && (
          <p style={{ color: "red", marginBottom: "1rem", textAlign: "center" }}>{error}</p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{
            width: "100%",
            padding: "0.75rem",
            backgroundColor: "#007bff",
            border: "none",
            color: "white",
            borderRadius: "6px",
            cursor: "pointer",
          }}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
      </form>
    </section>
  )
}
    