import { useContext, useEffect } from "react";
import UserContext from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../connection";

export default function useAuth() {
  const [user, setUser] = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      axios.get(`${API_URL}/auth/login`, {
        withCredentials: true
      }).then((response) => {
        if (response.data.error) {
          navigate("/login");
        } else {
          setUser(response.data.data);
        }
      }).catch(() => {
        navigate("/login");
      });
    }
  }, [user, navigate, setUser]);
}