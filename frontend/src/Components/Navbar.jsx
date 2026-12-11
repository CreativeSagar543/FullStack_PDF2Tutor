
import './Navbar.css';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('pdf2tutor_token')
  );

  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(!!localStorage.getItem('pdf2tutor_token'));
    };

    window.addEventListener('storage', checkLogin);

    return () => {
      window.removeEventListener('storage', checkLogin);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('pdf2tutor_token');
    localStorage.removeItem('pdf2tutor_user');
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <div className="brand-icon">
          <GraduationCap size={26} />
        </div>
        <span>PDF2<span className="brand-highlight">Tutor</span></span>
      </Link>

      <div className="menu">
        {isLoggedIn ? (
          <>
            <Link to="/dashboard" className="login-btn">
              Dashboard
            </Link>

            <button
              type="button"
              className="get-started-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/register" className="get-started-btn">
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
