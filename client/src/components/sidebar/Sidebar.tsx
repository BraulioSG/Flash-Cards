import { Link } from "react-router-dom";
import "./Sidebar.scss";

export default function Sidebar() {
  return (
    <aside id="sidebar">
      <div className="logo">
        <h1>Flash Cards</h1>
      </div>
      <nav>
        <ul>
          <li>
            <Link to="/">
              <span className="material-icons">home</span>
              Home
            </Link>
          </li>
          <li>
            <Link to="/mysubjects">
              <span className="material-icons">library_books</span>
              My Subjects
            </Link>
          </li>
          <li>
            <Link to="/contact">
              <span className="material-icons">mail</span>
              Contact
            </Link>
          </li>
        </ul>
      </nav>
      <div className="user">
        <h1>User</h1>
      </div>
    </aside>
  );
}