import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '../firebase';

const FUNCTION_URL = 'https://us-central1-genba-d778a.cloudfunctions.net/teachableCallback';

export default function TeachableCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    const code = searchParams.get('code');
    const oauthError = searchParams.get('error');
    const stateParam = searchParams.get('state');

    // Recover the email we embedded in the OAuth state before redirect
    let stateEmail = null;
    if (stateParam) {
      try {
        const decoded = JSON.parse(atob(decodeURIComponent(stateParam)));
        stateEmail = decoded.email || null;
      } catch {
        // state may not be our format — ignore
      }
    }

    if (oauthError) {
      setError('Teachable sign-in was cancelled or denied.');
      return;
    }

    if (!code) {
      setError('No authorization code received from Teachable.');
      return;
    }

    const exchangeCode = async () => {
      try {
        const response = await fetch(FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, stateEmail }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Authentication failed');
        }

        const { token } = await response.json();
        await signInWithCustomToken(auth, token);
        navigate('/onboarding', { replace: true });
      } catch (err) {
        console.error('Teachable callback error:', err);
        setError(err.message || 'Sign-in failed. Please try again.');
      }
    };

    exchangeCode();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gi-deep flex items-center justify-center">
        <div className="gi-card p-8 max-w-md w-full text-center">
          <p className="text-gi-ember mb-4">{error}</p>
          <button
            onClick={() => navigate('/login', { replace: true })}
            className="gi-button-primary w-full"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gi-deep flex items-center justify-center">
      <div className="text-center">
        <p className="text-gi-white text-lg font-light mb-2">Signing you in…</p>
        <p className="text-gi-horizon text-sm">Verifying your Teachable account</p>
      </div>
    </div>
  );
}
