import React, { useState } from "react";
import axios from "axios";
import "./CSS/Signup.css";

export default function Signup({ setUser, closeModal }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Signup form submit
  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      // Backend ko request bhejna
      const res = await axios.post("http://localhost:5000/signup", {
        name,
        email,
        password,
      });

      alert(res.data.message); // Success ya Error ka message backend se aayega

      if (res.data.user) {
        setUser(res.data.user); // Navbar update ke liye
        closeModal(); // modal close ho jaye after signup
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="wrapper signUp">
      <div className="illustration">
        <img
          src="https://i.pinimg.com/1200x/49/37/27/493727c8a3c48102359c181173600f6f.jpg"
          alt="illustration"
        />
      </div>
      <div className="form">
        <div className="heading">CREATE AN ACCOUNT</div>
        <form onSubmit={handleSignup}>
          <div>
            <label htmlFor="signup-name">Name</label>
            <input
              type="text"
              id="signup-name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="signup-email">E-Mail</label>
            <input
              type="email"
              id="signup-email"
              placeholder="Enter your mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="signup-password">Password</label>
            <input
              type="password"
              id="signup-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit">Sign Up</button>
        </form>
      </div>
    </div>
  );
}
