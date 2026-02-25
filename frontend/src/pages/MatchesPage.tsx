import { useMatches } from '../hooks/useQueries';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageCircle, Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Match } from '../backend';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import MatchCard from '../components/MatchCard';

export default function MatchesPage() {
  const { data: matches, isLoading } = useMatches();
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  const myPrincipal = identity?.getPrincipal().toString();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Matches</h1>
          <p className="text-muted-foreground text-sm">Your mutual connections</p>
        </div>
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-20 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const sortedMatches = [...(matches || [])].sort(
    (a, b) => Number(b.timestamp - a.timestamp)
  );

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Matches</h1>
        <p className="text-muted-foreground text-sm">Your mutual connections</p>
      </div>

      {sortedMatches.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <img
            src="/assets/generated/empty-matches.dim_400x400.png"
            alt="No matches yet"
            className="w-48 h-48 object-contain mb-6 opacity-80"
          />
          <h2 className="font-display text-xl font-bold text-foreground mb-2">No matches yet</h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Keep swiping! Your perfect match is out there.
          </p>
          <Button
            onClick={() => navigate({ to: '/discovery' })}
            className="rounded-2xl gradient-rose border-0 text-white hover:opacity-90"
          >
            <Heart className="w-4 h-4 mr-2 fill-white" />
            Start Discovering
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedMatches.map((match, idx) => (
            <MatchCard
              key={idx}
              match={match}
              myPrincipal={myPrincipal || ''}
            />
          ))}
        </div>
      )}
    </div>
  );
}
