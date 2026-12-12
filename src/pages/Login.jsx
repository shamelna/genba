import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import heroImage from '../../assets/hero-book-floating-water.jpg';

const TEACHABLE_SCHOOL_ID = '2020179';
const TEACHABLE_CLIENT_ID = 'K6V7G5AjggMbR45wX7WYM6dgJeozkRYU';
const TEACHABLE_REDIRECT_URI = 'https://genba.kaizenacademy.education/auth/teachable/callback';
const TEACHABLE_AUTHORIZE_URL = `https://sso.teachable.com/secure/${TEACHABLE_SCHOOL_ID}/identity/oauth_provider/authorize?client_id=${TEACHABLE_CLIENT_ID}&response_type=code&required_scopes=name:read%20email:read&redirect_uri=${encodeURIComponent(TEACHABLE_REDIRECT_URI)}`;

export default function Login() {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && currentUser) {
      if (currentUser.onboardingComplete) {
        navigate('/home', { replace: true });
      } else {
        navigate('/onboarding', { replace: true });
      }
    }
  }, [currentUser, loading, navigate]);

  const handleStart = () => {
    // Go straight to Teachable. The callback now reads the user's email/ID from
    // Teachable's SSO userinfo endpoint, so no email needs to be collected here.
    window.location.href = TEACHABLE_AUTHORIZE_URL;
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-gi-deep/80 via-gi-deep/90 to-gi-deep" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-light tracking-wider text-gi-white mb-2">
            Genba Ikigai
          </h1>
          <p className="text-gi-horizon text-sm mb-4">
            Leading to Serve - A Journey of Continuous Improvement
          </p>
          <p className="text-gi-white/80 text-sm">
            Welcome to your Genba Ikigai companion app
          </p>
        </div>

        <div className="gi-card p-8">
          <button type="button" onClick={handleStart} className="w-full gi-button-primary">
            Start Genba Ikigai Journey
          </button>
          <p className="text-gi-slate text-xs text-center mt-4">
            You'll be taken to Teachable to verify your account
          </p>
        </div>

        <div className="text-center mt-6">
          <a href="/admin" className="text-gi-horizon hover:text-gi-white text-sm">
            Admin Access
          </a>
        </div>

        <a
          href="https://kaizensolves.com"
          target="_blank"
          rel="noopener"
          className="block text-center mt-8"
        >
          <span className="block text-xs mb-2" style={{ color: '#94A3B8' }}>
            Brought to you by
          </span>
          <img
            src="/ks-lockup-light.svg"
            alt="Kaizen Solves"
            className="mx-auto"
            style={{ height: '24px', width: 'auto' }}
          />
          <span className="block text-xs mt-2" style={{ color: '#94A3B8' }}>
            kaizensolves.com
          </span>
        </a>
      </div>
    </div>
  );
}
