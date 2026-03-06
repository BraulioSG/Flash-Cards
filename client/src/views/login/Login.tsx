import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import UserContext from "../../context/UserContext";
import { API_URL } from "../../connection";
import axios from "axios";
import logo from "../../assets/logo.svg";
import "./Login.scss";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [waitingResponse, setWaitingResponse] = useState(false);
  const navigate = useNavigate();
  const [user, setUser] = useContext(UserContext);

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitingResponse(true);
    try {
      const response = await axios.get(`
        ${API_URL}/auth/login?email=${email}&password=${password}`,
        {
          withCredentials: true
        }
      );
      const { error } = response.data;
      if (error) {
        console.log(error);
        return;
      }
      setUser(response.data.data);
      navigate("/");

    } catch (error) {
      console.log(error);

    } finally {
      setWaitingResponse(false);
    }
  }

  return (
    <>
      <div className="login-logo">
        <Link to="/">
          <img src={logo} alt="" />
        </Link>
      </div>
      <div className="login-container">
        <form onSubmit={handleSubmit}>
          <h1>Login</h1>
          <div className="form-group">
            <label htmlFor="email">Email or username</label>
            <input
              id="email"
              type="text"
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
          <button type="submit" className="submit-btn primary" disabled={waitingResponse}>
            Login
          </button>
          <div className="toggle-container">
            <span>Need an account? </span>
            <Link to="/signup" className="toggle-btn">
              Sign up
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}