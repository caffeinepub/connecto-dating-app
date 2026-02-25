import { Heart, X, MapPin, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { UserProfile } from '../backend';
import { useState } from 'react';

interface ProfileCardProps {
  profile: UserProfile;
  onLike: () => void;
  onPass: () => void;
  isLiking?: boolean;
}

export default function ProfileCard({ profile, onLike, onPass, isLiking }: ProfileCardProps) {
  const [showInfo, setShowInfo] = useState(false);
  const [swipeDir, setSwipeDir] = useState<'left' | 'right' | null>(null);

  const photoUrl = profile.photos.length > 0
    ? profile.photos[0].getDirectURL()
    : null;

  const handleLike = () => {
    setSwipeDir('right');
    setTimeout(() => {
      setSwipeDir(null);
      onLike();
    }, 350);
  };

  const handlePass = () => {
    setSwipeDir('left');
    setTimeout(() => {
      setSwipeDir(null);
      onPass();
    }, 350);
  };

  return (
    <div
      className={`relative w-full max-w-sm mx-auto rounded-4xl overflow-hidden shadow-card-lg bg-card transition-all duration-350 ${
        swipeDir === 'left' ? 'animate-swipe-left' :
        swipeDir === 'right' ? 'animate-swipe-right' : ''
      }`}
      style={{ aspectRatio: '3/4' }}
    >
      {/* Photo */}
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={profile.displayName}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 gradient-rose-soft flex items-center justify-center">
          <div className="w-24 h-24 rounded-full gradient-rose flex items-center justify-center">
            <span className="text-white font-display text-4xl font-bold">
              {profile.displayName.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

      {/* Info toggle */}
      <button
        onClick={() => setShowInfo(!showInfo)}
        className="absolute top-4 right-4 w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
      >
        <Info className="w-4 h-4" />
      </button>

      {/* Profile info */}
      <div className="absolute bottom-0 left-0 right-0 p-5">
        <div className="mb-3">
          <h2 className="text-white font-display text-2xl font-bold">
            {profile.displayName}, {profile.age.toString()}
          </h2>
          {profile.location && (
            <div className="flex items-center gap-1 text-white/80 text-sm mt-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile.location}</span>
            </div>
          )}
        </div>

        {showInfo && (
          <div className="mb-3 animate-fade-in">
            {profile.bio && (
              <p className="text-white/90 text-sm mb-2 line-clamp-3">{profile.bio}</p>
            )}
            {profile.interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {profile.interests.slice(0, 5).map(interest => (
                  <Badge
                    key={interest}
                    className="bg-white/20 text-white border-0 text-xs rounded-full backdrop-blur-sm"
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-6 mt-4">
          <button
            onClick={handlePass}
            className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform"
          >
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
          <button
            onClick={handleLike}
            disabled={isLiking}
            className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform gradient-rose disabled:opacity-70"
          >
            <Heart className="w-7 h-7 text-white fill-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
