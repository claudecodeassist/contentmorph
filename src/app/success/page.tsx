'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [isActivated, setIsActivated] = useState(false);

  useEffect(() => {
    // Activate Pro status in localStorage
    localStorage.setItem('contentmorph_pro', 'true');
    if (sessionId) {
      localStorage.setItem('contentmorph_pro_session', sessionId);
    }
    localStorage.setItem('contentmorph_pro_activated', new Date().toISOString());
    setIsActivated(true);
  }, [sessionId]);

  return (
    <div className="max-w-md w-full text-center">
      {/* Success Icon */}
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
        <svg
          className="w-10 h-10 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      {/* Success Message */}
      <h1 className="text-3xl font-bold mb-4 gradient-text">
        Payment Successful!
      </h1>

      <p className="text-gray-400 mb-6">
        Thank you for upgrading to ContentMorph Pro! Your payment has been processed successfully.
      </p>

      {/* Pro Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30 mb-8">
        <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-purple-300 font-medium">Pro Member Activated</span>
      </div>

      {/* Order Details */}
      {sessionId && (
        <div className="bg-[#111] rounded-lg p-4 mb-8 border border-white/10">
          <p className="text-sm text-gray-500 mb-1">Session ID</p>
          <p className="text-sm text-gray-300 font-mono break-all">{sessionId}</p>
        </div>
      )}

      {/* What's Included */}
      <div className="bg-[#111] rounded-lg p-6 mb-8 border border-white/10 text-left">
        <h3 className="font-semibold mb-4 text-white">Your Pro benefits:</h3>
        <ul className="space-y-3">
          <li className="flex items-center gap-3 text-gray-300">
            <svg className="w-5 h-5 text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Unlimited content transformations</span>
          </li>
          <li className="flex items-center gap-3 text-gray-300">
            <svg className="w-5 h-5 text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>All 5 content formats</span>
          </li>
          <li className="flex items-center gap-3 text-gray-300">
            <svg className="w-5 h-5 text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Priority processing</span>
          </li>
          <li className="flex items-center gap-3 text-gray-300">
            <svg className="w-5 h-5 text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Advanced tone customization</span>
          </li>
          <li className="flex items-center gap-3 text-gray-300">
            <svg className="w-5 h-5 text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Email support</span>
          </li>
        </ul>
      </div>

      {/* CTA Button */}
      <Link
        href="/"
        className="inline-block w-full py-4 rounded-lg font-semibold text-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90 transition-opacity"
      >
        Start Creating Content
      </Link>

      {/* Help Link */}
      <p className="mt-6 text-sm text-gray-500">
        Need help? <a href="mailto:support@contentmorph.com" className="text-purple-400 hover:text-purple-300">Contact support</a>
      </p>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="max-w-md w-full text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-700 animate-pulse flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-gray-600 animate-pulse"></div>
      </div>
      <div className="h-8 bg-gray-700 rounded-lg w-3/4 mx-auto mb-4 animate-pulse"></div>
      <div className="h-4 bg-gray-700 rounded w-full mb-2 animate-pulse"></div>
      <div className="h-4 bg-gray-700 rounded w-2/3 mx-auto animate-pulse"></div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <Suspense fallback={<LoadingFallback />}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
