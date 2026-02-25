import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import type { UserProfile } from '../backend';

interface MatchCelebrationModalProps {
  isOpen: boolean;
  matchedProfile: UserProfile | null;
  matchedUserId: string;
  onClose: () => void;
}

export default function MatchCelebrationModal({
  isOpen,
  matchedProfile,
  matchedUserId,
  onClose,
}: MatchCelebrationModalProps) {
  const navigate = useNavigate();

  const handleMessage = () => {
    onClose();
    navigate({ to: '/messages/$userId', params: { userId: matchedUserId } });
  };

  const photoUrl = matchedProfile?.photos && matchedProfile.photos.length > 0
    ? matchedProfile.photos[0].getDirectURL()
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm w-full rounded-4xl border-0 shadow-card-lg p-0 overflow-hidden">
        <div className="gradient-rose p-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white/40 shadow-lg">
                {photoUrl ? (
                  <img src={photoUrl} alt={matchedProfile?.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-white/20 flex items-center justify-center">
                    <span className="text-white font-display text-3xl font-bold">
                      {matchedProfile?.displayName?.slice(0, 1).toUpperCase() || '?'}
                    </span>
                  </div>
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md animate-pulse-heart">
                <Heart className="w-4 h-4 text-primary fill-primary" />
              </div>
            </div>
          </div>

          <img
            src="/assets/generated/match-celebration.dim_600x600.png"
            alt="Match celebration"
            className="w-32 h-32 object-contain mx-auto mb-4 opacity-90"
          />

          <h2 className="text-white font-display text-3xl font-bold mb-2">It's a Match!</h2>
          <p className="text-white/90 text-base">
            You and <strong>{matchedProfile?.displayName || 'someone'}</strong> liked each other!
          </p>
        </div>

        <div className="p-6 space-y-3 bg-card">
          <Button
            onClick={handleMessage}
            className="w-full rounded-2xl gradient-rose border-0 text-white hover:opacity-90 h-12 text-base font-semibold"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Send a Message
          </Button>
          <Button
            variant="ghost"
            onClick={onClose}
            className="w-full rounded-2xl text-muted-foreground hover:text-foreground"
          >
            Keep Swiping
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
