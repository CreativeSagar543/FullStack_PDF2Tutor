
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  GraduationCap,
  UserRoundPlus,
  Eye,
  EyeOff
} from "lucide-react";

import "./Register.css";
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Register = () => {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!formData.terms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess("Account created successfully! Redirecting...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* LEFT SECTION */}

      <div className="register-left">

        <Link to="/" className="register-brand">
          <div className="register-logo">
            <GraduationCap size={28} />
          </div>

          <span>
            PDF2<span>Tutor</span>
          </span>
        </Link>

        <div className="register-intro">

          <div className="register-icon">
            <UserRoundPlus size={45} />
          </div>

          <h1>Start Your Learning Journey.</h1>

          <p>
            Create your account and experience a smarter
            way of learning with AI-powered study resources.
          </p>

          <div className="register-benefits">
            <div>✓ Convert PDFs into MCQs</div>
            <div>✓ Generate smart summaries</div>
            <div>✓ Watch AI-powered video lectures</div>
          </div>

        </div>

        <p className="register-footer">
          © 2026 PDF2Tutor. All rights reserved.
        </p>

      </div>

      {/* RIGHT SECTION */}

      <div className="register-right">

        <div className="register-card">

          <h2>Create Account</h2>

          <p className="register-subtitle">
            Join PDF2Tutor and make learning easier.
          </p>

          <form onSubmit={handleSubmit}>

            {/* NAME */}

            <div className="register-group">
              <label htmlFor="name">Full Name</label>

              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            {/* EMAIL */}

            <div className="register-group">
              <label htmlFor="email">Email Address</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}

            <div className="register-group">
              <label htmlFor="password">Password</label>

              <div className="register-password">

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>

              </div>
            </div>

            {/* CONFIRM PASSWORD */}

            <div className="register-group">
              <label htmlFor="confirmPassword">Confirm Password</label>

              <div className="register-password">

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>

              </div>
            </div>

            {/* TERMS */}

            <label className="register-terms">

              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
                required
              />

              <span>
                I agree to the Terms and Conditions.
              </span>

            </label>

            {/* ERROR */}

            {error && (
              <p className="register-error" role="alert">
                {error}
              </p>
            )}

            {/* SUCCESS */}

            {success && (
              <p className="register-success" role="status">
                {success}
              </p>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create My Account"}
            </button>

          </form>

          <div className="register-login">
            Already have an account?
            <Link to="/login"> Login</Link>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Register;
