import { useNavigate, Link, NavLink, useLocation } from "react-router-dom";
import ai from "../assets/ai.svg";
import profil from "../assets/profil.svg";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../main";
import { LoginCard } from "./LoginCard";
import { ProfilCard } from "../Profil/ProfilCard";
import "./NavBar.css";

export const NavBar = React.memo(function Navbar() {
  const { isLogedIn, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cardRef = useRef(null);
  const accountRef = useRef(null);

  const goToSection = (e, id) => {
    e.preventDefault();
    setIsMenuOpen(false);

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollToSection: id } });
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }) =>
    `mx-nav-link ${isActive ? "mx-nav-link-active" : ""}`;

  return (
    <header className="mx-nav">
      <div className="mx-nav-inner">
        <Link to="/" className="mx-nav-brand" aria-label="Cloudify home">
          <span className="mx-nav-logo">
            <img src={ai} alt="" />
          </span>
          <span className="mx-nav-brand-name">Cloudify</span>
        </Link>

        <nav
          className={`mx-nav-menu ${isMenuOpen ? "mx-nav-menu-open" : ""}`}
          aria-label="Primary navigation"
        >
          <div className="mx-nav-group">
            <NavLink to="/keys" className={linkClass}>
             Dashboard
            </NavLink>
            <NavLink to="/dashboard" className={linkClass}>
              AI Chat
            </NavLink>
          </div>

          <span className="mx-nav-divider" aria-hidden="true" />

          <div className="mx-nav-group">
            <a
              href="#features"
              className="mx-nav-link"
              onClick={(e) => goToSection(e, "features")}
            >
              Features
            </a>
            <a
              href="#subscriptions"
              className="mx-nav-link"
              onClick={(e) => goToSection(e, "subscriptions")}
            >
              Plans
            </a>
            <a
              href="#faq"
              className="mx-nav-link"
              onClick={(e) => goToSection(e, "faq")}
            >
              How it works
            </a>
          </div>
        </nav>

        <div className="mx-nav-right">
          <div className="mx-nav-account" ref={accountRef}>
            {!isLoading && !isLogedIn && (
              <>
                <button
                  type="button"
                  className="mx-nav-login"
                  onClick={() => setIsOpen((prev) => !prev)}
                  aria-expanded={isOpen}
                >
                  Login
                </button>
                {isOpen && (
                  <LoginCard ref={cardRef} setCardVisibility={setIsOpen} />
                )}
              </>
            )}

            {!isLoading && isLogedIn && (
              <>
                <button
                  type="button"
                  className="mx-nav-avatar"
                  onClick={() => setIsOpen((prev) => !prev)}
                  aria-label="Open profile menu"
                  aria-expanded={isOpen}
                >
                  <img src={profil} alt="" />
                </button>
                {isOpen && (
                  <ProfilCard ref={cardRef} setCardVisibility={setIsOpen} />
                )}
              </>
            )}
          </div>

          <button
            type="button"
            className={`mx-nav-burger ${isMenuOpen ? "mx-nav-burger-open" : ""}`}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
});