import React, { useState } from "react";
import axios from "axios";

export default function Login({ setUser, closeModal }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8000/login", {
        email,
        password,
      });

      alert(res.data.message); // Success message
      setUser(res.data.user);  // Navbar me login status update hoga
      closeModal && closeModal();

    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="wrapper signIn">
      <div className="illustration">
        <img
          src="https://i.pinimg.com/736x/58/76/d4/5876d4fe94985627e09a3d1fc4799229.jpg"
          alt="illustration"
        />
      </div>
      <div className="form">
        <div className="heading">LOGIN</div>
        <form onSubmit={handleLogin}>
          <div>
            <label htmlFor="login-email">E-Mail</label>
            <input
              type="email"
              id="login-email"
              placeholder="Enter your mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="login-password">Password</label>
            <input
              type="password"
              id="login-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}
