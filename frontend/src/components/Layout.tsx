import { Link, useLocation } from '@tanstack/react-router';
import { Heart, Compass, MessageCircle, Bell, Settings } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useGetCallerUserProfile } from '../hooks/useQueries';

const navItems = [
  { path: '/discovery', icon: Compass, label: 'Discover' },
  { path: '/matches', icon: Heart, label: 'Matches' },
  { path: '/activity', icon: Bell, label: 'Activity' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const queryClient = useQueryClient();
  const location = useLocation();
  const isAuthenticated = !!identity;
  const { data: userProfile } = useGetCallerUserProfile();

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: unknown) {
        const err = error as Error;
        if (err?.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const getPhotoUrl = () => {
    if (userProfile?.photos && userProfile.photos.length > 0) {
      return userProfile.photos[0].getDirectURL();
    }
    return undefined;
  };

  const initials = userProfile?.displayName
    ? userProfile.displayName.slice(0, 2).toUpperCase()
    : '?';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/discovery" className="flex items-center gap-2">
            <img
              src="/assets/generated/connecto-logo.dim_256x256.png"
              alt="Connecto"
              className="w-8 h-8 object-contain"
            />
            <span className="font-display font-bold text-xl text-gradient-rose">Connecto</span>
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated && userProfile && (
              <Avatar className="w-8 h-8 cursor-pointer" onClick={() => {}}>
                <AvatarImage src={getPhotoUrl()} alt={userProfile.displayName} />
                <AvatarFallback className="gradient-rose text-white text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            )}
            <Button
              onClick={handleAuth}
              disabled={isLoggingIn}
              variant={isAuthenticated ? 'outline' : 'default'}
              size="sm"
              className={isAuthenticated ? '' : 'gradient-rose text-white border-0 hover:opacity-90'}
            >
              {isLoggingIn ? 'Signing in...' : isAuthenticated ? 'Sign Out' : 'Sign In'}
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        {children}
      </main>

      {/* Bottom navigation (only when authenticated) */}
      {isAuthenticated && (
        <nav className="sticky bottom-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border">
          <div className="max-w-lg mx-auto px-4">
            <div className="flex items-center justify-around h-16">
              {navItems.map(({ path, icon: Icon, label }) => {
                const isActive = location.pathname === path || (path === '/discovery' && location.pathname === '/');
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                      isActive
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`}
                      fill={isActive ? 'currentColor' : 'none'}
                    />
                    <span className="text-xs font-medium">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      {/* Footer */}
      <footer className="bg-card border-t border-border py-4 text-center">
        <p className="text-xs text-muted-foreground font-body">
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
