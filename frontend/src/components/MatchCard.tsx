import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { MessageCircle, Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Match } from '../backend';
import { Principal } from '@dfinity/principal';
import { useGetUserProfile } from '../hooks/useQueries';

interface MatchCardProps {
  match: Match;
  myPrincipal: string;
}

export default function MatchCard({ match, myPrincipal }: MatchCardProps) {
  const navigate = useNavigate();
  const otherPrincipal = match.user1.toString() === myPrincipal ? match.user2 : match.user1;
  const { data: otherProfile } = useGetUserProfile(otherPrincipal);

  const photoUrl = otherProfile?.photos && otherProfile.photos.length > 0
    ? otherProfile.photos[0].getDirectURL()
    : undefined;

  const initials = otherProfile?.displayName
    ? otherProfile.displayName.slice(0, 2).toUpperCase()
    : '??';

  const timeAgo = formatDistanceToNow(
    new Date(Number(match.timestamp / BigInt(1_000_000))),
    { addSuffix: true }
  );

  const handleMessage = () => {
    navigate({ to: '/messages/$userId', params: { userId: otherPrincipal.toString() } });
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-card rounded-2xl shadow-card hover:shadow-card-lg transition-shadow animate-fade-in">
      <div className="relative">
        <Avatar className="w-14 h-14">
          <AvatarImage src={photoUrl} alt={otherProfile?.displayName} />
          <AvatarFallback className="gradient-rose text-white font-semibold text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 gradient-rose rounded-full flex items-center justify-center">
          <Heart className="w-2.5 h-2.5 text-white fill-white" />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-foreground truncate">
          {otherProfile?.displayName || 'Loading...'}
        </h3>
        <p className="text-xs text-muted-foreground">Matched {timeAgo}</p>
      </div>

      <Button
        onClick={handleMessage}
        size="sm"
        className="rounded-xl gradient-rose border-0 text-white hover:opacity-90 shrink-0"
      >
        <MessageCircle className="w-4 h-4 mr-1.5" />
        Message
      </Button>
    </div>
  );
}
