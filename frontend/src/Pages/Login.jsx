
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, BookOpen } from 'lucide-react';
import './Login.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const email = formData.get('email');
    const password = formData.get('password');

    try {
      const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Please try again.');
      }

      if (!data.token) {
        throw new Error('Login response did not contain an authentication token.');
      }

      localStorage.setItem('pdf2tutor_token', data.token);

      if (data.user) {
        localStorage.setItem(
          'pdf2tutor_user',
          JSON.stringify(data.user)
        );
      }

      window.location.href = '/dashboard';

    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-left">
        <Link to="/" className="login-brand">
          <div className="login-logo">
            <GraduationCap size={28} />
          </div>
          <span>PDF2<span>Tutor</span></span>
        </Link>

        <div className="login-intro">
          <div className="intro-icon">
            <BookOpen size={45} />
          </div>

          <h1>Learn Smarter.<br />Not Harder.</h1>

          <p>
            Transform your study notes into interactive quizzes,
            smart summaries and AI-powered video lectures.
          </p>

          <div className="login-benefits">
            <div>✓ AI-generated MCQs</div>
            <div>✓ Smart PDF summaries</div>
            <div>✓ AI video lectures</div>
          </div>
        </div>

        <p className="left-footer">
          © 2026 PDF2Tutor. All rights reserved.
        </p>
      </div>

      <div className="login-right">
        <div className="login-card">

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Login to continue your learning journey.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" name="remember" />
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            {error && (
              <p style={{ color: 'red', marginBottom: '12px' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to your account'}
            </button>

          </form>

          <div className="register-link">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;
