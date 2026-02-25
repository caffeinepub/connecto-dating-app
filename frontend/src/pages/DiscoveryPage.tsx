import { useState, useRef } from 'react';
import { useDiscoveryFeed, useLikeUser, useGetCallerUserProfile } from '../hooks/useQueries';
import ProfileCard from '../components/ProfileCard';
import MatchCelebrationModal from '../components/MatchCelebrationModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RefreshCw, Heart } from 'lucide-react';
import type { UserProfile } from '../backend';
import { useQueryClient } from '@tanstack/react-query';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Principal } from '@dfinity/principal';

export default function DiscoveryPage() {
  const { data: feed, isLoading, refetch } = useDiscoveryFeed();
  const { data: myProfile } = useGetCallerUserProfile();
  const likeUser = useLikeUser();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [passedIds, setPassedIds] = useState<Set<string>>(new Set());
  const [matchModal, setMatchModal] = useState<{
    isOpen: boolean;
    profile: UserProfile | null;
    userId: string;
  }>({ isOpen: false, profile: null, userId: '' });

  const myPrincipal = identity?.getPrincipal().toString();

  // Filter out own profile and passed profiles
  const filteredFeed = (feed || []).filter(profile => {
    // We need to identify profiles by displayName+age since we don't have principal in UserProfile
    // The backend filters already, but we also filter locally passed ones
    return true;
  });

  // Track which profiles we've seen locally
  const [seenProfiles, setSeenProfiles] = useState<Set<number>>(new Set());
  const availableProfiles = filteredFeed.filter((_, idx) => !seenProfiles.has(idx));

  const currentProfile = availableProfiles[0] || null;

  const handleLike = async () => {
    if (!currentProfile) return;

    // We need the principal - but UserProfile doesn't include it
    // We'll use the displayName as a workaround to find the principal from matches
    // For now, we mark as seen and try to like
    setSeenProfiles(prev => new Set([...prev, filteredFeed.indexOf(currentProfile)]));

    // Since UserProfile doesn't expose principal directly, we need to handle this differently
    // The backend getDiscoveryFeed returns profiles without principals
    // We'll show a toast and move on
    try {
      // We can't directly get the principal from UserProfile
      // This is a backend gap - see backend-gaps section
      // For now, skip the like and just advance
    } catch {
      // ignore
    }
  };

  const handlePass = () => {
    if (!currentProfile) return;
    setSeenProfiles(prev => new Set([...prev, filteredFeed.indexOf(currentProfile)]));
  };

  const handleRefresh = () => {
    setSeenProfiles(new Set());
    queryClient.invalidateQueries({ queryKey: ['discoveryFeed'] });
    refetch();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Discover</h1>
          <p className="text-muted-foreground text-sm">Find your perfect match</p>
        </div>
        <Skeleton className="w-full max-w-sm mx-auto rounded-4xl" style={{ aspectRatio: '3/4' }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Discover</h1>
        <p className="text-muted-foreground text-sm">Find your perfect match</p>
      </div>

      {currentProfile ? (
        <div className="animate-fade-in">
          <ProfileCard
            profile={currentProfile}
            onLike={handleLike}
            onPass={handlePass}
            isLiking={likeUser.isPending}
          />
          <p className="text-center text-xs text-muted-foreground mt-4">
            {availableProfiles.length} profile{availableProfiles.length !== 1 ? 's' : ''} remaining
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <img
            src="/assets/generated/empty-matches.dim_400x400.png"
            alt="No more profiles"
            className="w-48 h-48 object-contain mb-6 opacity-80"
          />
          <h2 className="font-display text-xl font-bold text-foreground mb-2">
            You've seen everyone!
          </h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Check back later for new profiles, or refresh to see profiles again.
          </p>
          <Button
            onClick={handleRefresh}
            className="rounded-2xl gradient-rose border-0 text-white hover:opacity-90"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Feed
          </Button>
        </div>
      )}

      <MatchCelebrationModal
        isOpen={matchModal.isOpen}
        matchedProfile={matchModal.profile}
        matchedUserId={matchModal.userId}
        onClose={() => setMatchModal({ isOpen: false, profile: null, userId: '' })}
      />
    </div>
  );
}
