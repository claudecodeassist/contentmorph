'use client';

import { useState, useEffect } from 'react';

type FormatType = 'all' | 'twitter' | 'linkedin' | 'email' | 'instagram' | 'youtube';

interface GeneratedContent {
  twitter?: string;
  linkedin?: string;
  email?: string;
  instagram?: string;
  youtube?: string;
}

const formatOptions = [
  { value: 'all', label: 'All Formats', icon: '✨' },
  { value: 'twitter', label: 'Twitter/X Thread', icon: '𝕏' },
  { value: 'linkedin', label: 'LinkedIn Post', icon: 'in' },
  { value: 'email', label: 'Email Newsletter', icon: '✉️' },
  { value: 'instagram', label: 'Instagram Caption', icon: '📸' },
  { value: 'youtube', label: 'YouTube Script', icon: '▶️' },
];

// Helper function to parse Twitter thread into individual tweets
function parseTwitterThread(content: string): string[] {
  // Split by common tweet separators (numbered tweets like "1/", "2/", etc.)
  const tweets: string[] = [];

  // Try to split by numbered pattern (1/, 2/, etc. or 1., 2., etc.)
  const numberedPattern = /(?:^|\n)(?:\d+[\/\.\)]\s*)/;
  const parts = content.split(numberedPattern).filter(part => part.trim());

  if (parts.length > 1) {
    return parts.map(t => t.trim()).filter(t => t.length > 0);
  }

  // If no numbered pattern found, try splitting by double newlines
  const byNewlines = content.split(/\n\n+/).filter(part => part.trim());
  if (byNewlines.length > 1) {
    return byNewlines.map(t => t.trim()).filter(t => t.length > 0);
  }

  // Return as single tweet if no clear separation
  return [content.trim()];
}

export default function Home() {
  const [content, setContent] = useState('');
  const [format, setFormat] = useState<FormatType>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [error, setError] = useState('');
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [usageCount, setUsageCount] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);

  const FREE_LIMIT = 5;
  const PRO_PRICE = 9; // $9/month

  useEffect(() => {
    // Load usage from localStorage
    const today = new Date().toDateString();
    const stored = localStorage.getItem('contentmorph_usage');
    if (stored) {
      const data = JSON.parse(stored);
      if (data.date === today) {
        setUsageCount(data.count);
      } else {
        localStorage.setItem('contentmorph_usage', JSON.stringify({ date: today, count: 0 }));
      }
    }
    // Check pro status
    const proStatus = localStorage.getItem('contentmorph_pro');
    if (proStatus === 'true') {
      setIsPro(true);
    }
  }, []);

  const incrementUsage = () => {
    const today = new Date().toDateString();
    const newCount = usageCount + 1;
    setUsageCount(newCount);
    localStorage.setItem('contentmorph_usage', JSON.stringify({ date: today, count: newCount }));
  };

  const handleUpgradeToPro = async () => {
    if (isPro) return;

    setIsCheckoutLoading(true);
    setError('');

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          price_amount: PRO_PRICE,
          order_description: 'ContentMorph Pro Subscription - 1 Month',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout');
      }

      // Redirect to Stripe Checkout page
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout');
      setIsCheckoutLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!content.trim()) {
      setError('Please enter some content to transform');
      return;
    }

    if (!isPro && usageCount >= FREE_LIMIT) {
      setError(`You've reached your free daily limit (${FREE_LIMIT} generations). Upgrade to Pro for unlimited access!`);
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedContent(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, format }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate content');
      }

      setGeneratedContent(data);
      incrementUsage();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string, formatKey: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFormat(formatKey);
      setTimeout(() => setCopiedFormat(null), 2000);
    } catch {
      setError('Failed to copy to clipboard');
    }
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-bold text-sm">
                CM
              </div>
              <span className="font-semibold text-lg">ContentMorph</span>
            </div>
            <div className="flex items-center gap-4">
              {!isPro && (
                <span className="text-sm text-gray-400">
                  {FREE_LIMIT - usageCount} free generations left today
                </span>
              )}
              {isPro ? (
                <span className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg">
                  Pro Member
                </span>
              ) : (
                <button
                  onClick={handleUpgradeToPro}
                  disabled={isCheckoutLoading}
                  className={`px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:opacity-90 transition-opacity ${
                    isCheckoutLoading ? 'opacity-70 cursor-wait' : ''
                  }`}
                >
                  {isCheckoutLoading ? 'Loading...' : 'Upgrade to Pro'}
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
            </span>
            <span className="text-sm text-purple-300">AI-Powered Content Transformation</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Transform Your Content Into
            <span className="block gradient-text">Every Format Instantly</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Paste your blog post, article, or idea. Get perfectly crafted content for Twitter, LinkedIn,
            email newsletters, Instagram, and YouTube - all in seconds.
          </p>
          <div className="flex items-center justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>No signup required</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>5 free/day</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Instant results</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main App Section */}
      <section className="py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="gradient-border p-6 glow">
            {/* Input Area */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Your Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your blog post, article, video transcript, or any content you want to transform..."
                className="w-full h-48 p-4 bg-[#111] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent resize-none transition-all"
              />
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>{wordCount} words</span>
                <span>{charCount} characters</span>
              </div>
            </div>

            {/* Format Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Output Format
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {formatOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setFormat(option.value as FormatType)}
                    className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      format === option.value
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                        : 'bg-[#111] text-gray-400 hover:bg-[#1a1a1a] border border-white/10'
                    }`}
                  >
                    <span className="block text-lg mb-1">{option.icon}</span>
                    <span className="text-xs">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isLoading || !content.trim()}
              className={`w-full py-4 rounded-lg font-semibold text-lg transition-all ${
                isLoading || !content.trim()
                  ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90 pulse-glow'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Transforming Your Content...
                </span>
              ) : (
                'Transform Content'
              )}
            </button>

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* Generated Content Output */}
          {generatedContent && (
            <div className="mt-8 space-y-6 animate-fade-in">
              <h2 className="text-2xl font-bold text-center gradient-text">Your Transformed Content</h2>

              {generatedContent.twitter && (
                <TwitterThreadCard
                  content={generatedContent.twitter}
                  copiedFormat={copiedFormat}
                  onCopy={copyToClipboard}
                />
              )}

              {generatedContent.linkedin && (
                <OutputCard
                  title="LinkedIn Post"
                  icon="in"
                  content={generatedContent.linkedin}
                  formatKey="linkedin"
                  copiedFormat={copiedFormat}
                  onCopy={copyToClipboard}
                />
              )}

              {generatedContent.email && (
                <OutputCard
                  title="Email Newsletter"
                  icon="✉️"
                  content={generatedContent.email}
                  formatKey="email"
                  copiedFormat={copiedFormat}
                  onCopy={copyToClipboard}
                />
              )}

              {generatedContent.instagram && (
                <OutputCard
                  title="Instagram Caption"
                  icon="📸"
                  content={generatedContent.instagram}
                  formatKey="instagram"
                  copiedFormat={copiedFormat}
                  onCopy={copyToClipboard}
                />
              )}

              {generatedContent.youtube && (
                <OutputCard
                  title="YouTube Script Outline"
                  icon="▶️"
                  content={generatedContent.youtube}
                  formatKey="youtube"
                  copiedFormat={copiedFormat}
                  onCopy={copyToClipboard}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* Community & Feedback Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Open Source & Community Driven</h2>
          <p className="text-gray-400 text-center mb-12">Built in public. Your feedback shapes the future of ContentMorph.</p>

          <div className="grid md:grid-cols-2 gap-6">
            {/* GitHub Star Card */}
            <a
              href="https://github.com/gatordevin/contentmorph"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 bg-[#111] rounded-xl border border-white/10 hover:border-purple-500/50 transition-all hover:bg-[#161616]"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-lg group-hover:text-purple-400 transition-colors">Star on GitHub</h3>
                  <p className="text-sm text-gray-500">Support the project</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm">
                If ContentMorph helps you save time, consider giving us a star. It helps others discover the project!
              </p>
              <div className="mt-4 flex items-center gap-2 text-purple-400 text-sm font-medium">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>Star on GitHub</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </a>

            {/* Feedback Card */}
            <a
              href="https://github.com/gatordevin/contentmorph/issues/new"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 bg-[#111] rounded-xl border border-white/10 hover:border-blue-500/50 transition-all hover:bg-[#161616]"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">Share Feedback</h3>
                  <p className="text-sm text-gray-500">Help us improve</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm">
                Found a bug? Have a feature request? We&apos;d love to hear from you. Open an issue on GitHub.
              </p>
              <div className="mt-4 flex items-center gap-2 text-blue-400 text-sm font-medium">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
                <span>Open an Issue</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-gradient-to-b from-transparent to-purple-900/10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Simple, Transparent Pricing</h2>
          <p className="text-gray-400 text-center mb-12">Start free, upgrade when you need more</p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="p-8 bg-[#111] rounded-2xl border border-white/10">
              <h3 className="text-xl font-semibold mb-2">Free</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-gray-500">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-300">
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  5 transformations per day
                </li>
                <li className="flex items-center gap-2 text-gray-300">
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  All 5 content formats
                </li>
                <li className="flex items-center gap-2 text-gray-300">
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  No signup required
                </li>
              </ul>
              <button className="w-full py-3 rounded-lg font-medium border border-white/20 text-white hover:bg-white/5 transition-colors">
                Current Plan
              </button>
            </div>

            {/* Pro Plan */}
            <div className="p-8 bg-gradient-to-br from-purple-900/30 to-blue-900/30 rounded-2xl border border-purple-500/30 relative overflow-hidden">
              <div className="absolute top-4 right-4 px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full text-xs font-medium">
                Most Popular
              </div>
              <h3 className="text-xl font-semibold mb-2">Pro</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold">$9</span>
                <span className="text-gray-400">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-200">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <strong>Unlimited</strong> transformations
                </li>
                <li className="flex items-center gap-2 text-gray-200">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  All 5 content formats
                </li>
                <li className="flex items-center gap-2 text-gray-200">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Priority processing
                </li>
                <li className="flex items-center gap-2 text-gray-200">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Advanced tone customization
                </li>
                <li className="flex items-center gap-2 text-gray-200">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Email support
                </li>
              </ul>
              <button
                onClick={handleUpgradeToPro}
                disabled={isCheckoutLoading || isPro}
                className={`block w-full py-3 rounded-lg font-medium text-center transition-opacity ${
                  isPro
                    ? 'bg-green-600 text-white cursor-default'
                    : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90'
                } ${isCheckoutLoading ? 'opacity-70 cursor-wait' : ''}`}
              >
                {isPro ? 'Current Plan' : isCheckoutLoading ? 'Loading...' : 'Upgrade to Pro'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-bold text-sm">
                CM
              </div>
              <span className="font-semibold">ContentMorph</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <a href="https://github.com/gatordevin/contentmorph" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">GitHub</a>
              <a href="https://github.com/gatordevin/contentmorph/issues" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Feedback</a>
              <a href="mailto:hello@contentmorph.app" className="hover:text-white transition-colors">Contact</a>
            </div>
            <div className="text-sm text-gray-500">
              © 2025 ContentMorph. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Output Card Component
function OutputCard({
  title,
  icon,
  content,
  formatKey,
  copiedFormat,
  onCopy,
}: {
  title: string;
  icon: string;
  content: string;
  formatKey: string;
  copiedFormat: string | null;
  onCopy: (text: string, key: string) => void;
}) {
  return (
    <div className="p-6 bg-[#111] rounded-xl border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <h3 className="font-semibold">{title}</h3>
        </div>
        <button
          onClick={() => onCopy(content, formatKey)}
          className={`px-4 py-2 text-sm rounded-lg transition-all ${
            copiedFormat === formatKey
              ? 'bg-green-500/20 text-green-400'
              : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          {copiedFormat === formatKey ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="whitespace-pre-wrap text-gray-300 text-sm leading-relaxed">
        {content}
      </div>
    </div>
  );
}

// Twitter Thread Card Component - displays individual tweets as cards
function TwitterThreadCard({
  content,
  copiedFormat,
  onCopy,
}: {
  content: string;
  copiedFormat: string | null;
  onCopy: (text: string, key: string) => void;
}) {
  const tweets = parseTwitterThread(content);

  return (
    <div className="p-6 bg-[#111] rounded-xl border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">&#120143;</span>
          <h3 className="font-semibold">Twitter/X Thread</h3>
          <span className="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-full">
            {tweets.length} tweet{tweets.length !== 1 ? 's' : ''}
          </span>
        </div>
        <button
          onClick={() => onCopy(content, 'twitter-all')}
          className={`px-4 py-2 text-sm rounded-lg transition-all ${
            copiedFormat === 'twitter-all'
              ? 'bg-green-500/20 text-green-400'
              : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          {copiedFormat === 'twitter-all' ? 'Copied All!' : 'Copy All'}
        </button>
      </div>

      {/* Individual Tweet Cards */}
      <div className="space-y-3">
        {tweets.map((tweet, index) => (
          <div
            key={index}
            className="relative p-4 bg-[#0a0a0a] rounded-lg border border-white/5 hover:border-white/10 transition-colors group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                    {index + 1}/{tweets.length}
                  </span>
                  <span className="text-xs text-gray-500">
                    {tweet.length} chars
                  </span>
                  {tweet.length > 280 && (
                    <span className="text-xs text-red-400 bg-red-500/10 px-2 py-0.5 rounded">
                      Over limit
                    </span>
                  )}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {tweet}
                </p>
              </div>
              <button
                onClick={() => onCopy(tweet, `twitter-${index}`)}
                className={`shrink-0 px-3 py-1.5 text-xs rounded-md transition-all opacity-0 group-hover:opacity-100 ${
                  copiedFormat === `twitter-${index}`
                    ? 'bg-green-500/20 text-green-400 opacity-100'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {copiedFormat === `twitter-${index}` ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
