import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Heart, Sparkles, Shield, MessageCircle } from 'lucide-react';

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: unknown) {
      const err = error as Error;
      console.error('Login error:', err?.message);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="max-w-md mx-auto">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <img
              src="/assets/generated/connecto-logo.dim_256x256.png"
              alt="Connecto"
              className="w-16 h-16 object-contain"
            />
            <h1 className="font-display text-4xl font-bold text-gradient-rose">Connecto</h1>
          </div>

          {/* Hero image */}
          <div className="relative mb-8">
            <img
              src="/assets/generated/onboarding-hero.dim_1200x800.png"
              alt="Find your match"
              className="w-full max-w-sm mx-auto rounded-4xl object-cover shadow-card-lg"
              style={{ aspectRatio: '4/3' }}
            />
            <div className="absolute -top-3 -right-3 w-12 h-12 gradient-rose rounded-full flex items-center justify-center shadow-rose-glow animate-pulse-heart">
              <Heart className="w-6 h-6 text-white fill-white" />
            </div>
          </div>

          <h2 className="font-display text-3xl font-bold text-foreground mb-3">
            Find Your Perfect Match
          </h2>
          <p className="text-muted-foreground text-base mb-8 leading-relaxed">
            Connect with real people who share your interests. Swipe, match, and start meaningful conversations.
          </p>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { icon: Sparkles, label: 'Smart Matching' },
              { icon: Shield, label: 'Safe & Secure' },
              { icon: MessageCircle, label: 'Real Connections' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-secondary">
                <div className="w-9 h-9 gradient-rose rounded-xl flex items-center justify-center">
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-medium text-foreground text-center">{label}</span>
              </div>
            ))}
          </div>

          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full h-14 rounded-2xl gradient-rose border-0 text-white text-lg font-semibold hover:opacity-90 shadow-rose-glow"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Heart className="w-5 h-5 fill-white" />
                Get Started
              </span>
            )}
          </Button>
          <p className="text-xs text-muted-foreground mt-3">
            Secure sign-in with Internet Identity
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-center border-t border-border">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Connecto · Built with{' '}
          <Heart className="inline w-3 h-3 text-primary fill-primary" />{' '}
          using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'connecto-dating-app')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
