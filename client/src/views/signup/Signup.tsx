import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../login/Login.scss";
import logo from "../../assets/logo.svg";
import axios from "axios";
import { API_URL } from "../../connection";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let response = undefined;
    if (password !== confirmPassword) {
      console.log("Passwords do not match");
      return;
    }
    try {
      response = await axios.post(`${API_URL}/auth/signup`, {
        email,
        password,
        username,
      }, {
        withCredentials: true
      });

      const { error } = response.data;
      if (error) {
        console.log(error);
        return;
      }
      navigate("/login");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div className="login-logo">
        <Link to="/">
          <img src={logo} alt="" />
        </Link>
      </div>
      <div className="login-container">
        <form onSubmit={handleSubmit}>
          <h1>Sign Up</h1>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="submit-btn primary">
            Sign Up
          </button>
          <div className="toggle-container">
            <span>Already have an account? </span>
            <Link to="/login" className="toggle-btn">
              Login
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
