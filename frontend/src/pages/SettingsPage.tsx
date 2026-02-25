import { useState, useRef, useEffect } from 'react';
import { useGetCallerUserProfile, useSaveCallerUserProfile, useUpdateVisibility } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Camera, X, Plus, Save, Eye, EyeOff, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Gender, ExternalBlob } from '../backend';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

const INTEREST_SUGGESTIONS = [
  'Travel', 'Music', 'Cooking', 'Fitness', 'Reading', 'Art', 'Photography',
  'Hiking', 'Movies', 'Gaming', 'Dancing', 'Yoga', 'Coffee', 'Wine', 'Pets',
];

export default function SettingsPage() {
  const { data: profile, isLoading } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();
  const updateVisibility = useUpdateVisibility();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');
  const [preferredGender, setPreferredGender] = useState<Gender>(Gender.other);
  const [ageRange, setAgeRange] = useState<[number, number]>([18, 45]);
  const [isVisible, setIsVisible] = useState(true);
  const [newPhotoFiles, setNewPhotoFiles] = useState<File[]>([]);
  const [newPhotoPreviews, setNewPhotoPreviews] = useState<string[]>([]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (profile && !initialized) {
      setBio(profile.bio);
      setInterests([...profile.interests]);
      setPreferredGender(profile.preferredGender);
      setAgeRange([Number(profile.ageRange[0]), Number(profile.ageRange[1])]);
      setIsVisible(profile.isVisible);
      setInitialized(true);
    }
  }, [profile, initialized]);

  const addInterest = (interest: string) => {
    const trimmed = interest.trim();
    if (trimmed && !interests.includes(trimmed) && interests.length < 10) {
      setInterests([...interests, trimmed]);
      setInterestInput('');
    }
  };

  const removeInterest = (interest: string) => {
    setInterests(interests.filter(i => i !== interest));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const existingCount = (profile?.photos.length || 0) + newPhotoFiles.length;
    const remaining = 5 - existingCount;
    const toAdd = files.slice(0, remaining);

    setNewPhotoFiles(prev => [...prev, ...toAdd]);
    toAdd.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setNewPhotoPreviews(prev => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleVisibilityToggle = async (checked: boolean) => {
    setIsVisible(checked);
    try {
      await updateVisibility.mutateAsync(checked);
      toast.success(checked ? 'Profile is now visible' : 'Profile is now hidden');
    } catch {
      setIsVisible(!checked);
      toast.error('Failed to update visibility');
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    try {
      await saveProfile.mutateAsync({
        profile: {
          ...profile,
          bio,
          interests,
          preferredGender,
          ageRange: [BigInt(ageRange[0]), BigInt(ageRange[1])],
          isVisible,
        },
        newPhotoFiles,
      });
      setNewPhotoFiles([]);
      setNewPhotoPreviews([]);
      toast.success('Profile saved! ✨');
    } catch {
      toast.error('Failed to save profile');
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const genderOptions: { value: Gender; label: string }[] = [
    { value: Gender.male, label: 'Men' },
    { value: Gender.female, label: 'Women' },
    { value: Gender.other, label: 'Everyone' },
  ];

  const mainPhotoUrl = profile?.photos && profile.photos.length > 0
    ? profile.photos[0].getDirectURL()
    : undefined;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        </div>
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your profile & preferences</p>
      </div>

      {/* Profile header */}
      <div className="flex items-center gap-4 p-4 bg-card rounded-2xl shadow-card">
        <Avatar className="w-16 h-16">
          <AvatarImage src={mainPhotoUrl} alt={profile?.displayName} />
          <AvatarFallback className="gradient-rose text-white font-bold text-xl">
            {profile?.displayName?.slice(0, 2).toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">{profile?.displayName}</h2>
          <p className="text-sm text-muted-foreground">{profile?.age?.toString()} · {profile?.location}</p>
        </div>
      </div>

      {/* Bio */}
      <div className="bg-card rounded-2xl shadow-card p-5 space-y-4">
        <h3 className="font-display font-semibold text-foreground">About Me</h3>
        <div className="space-y-2">
          <Label htmlFor="bio" className="text-sm font-medium">Bio</Label>
          <Textarea
            id="bio"
            value={bio}
            onChange={e => setBio(e.target.value)}
            rows={3}
            maxLength={300}
            className="rounded-xl border-border/60 focus:border-primary resize-none"
          />
          <p className="text-xs text-muted-foreground text-right">{bio.length}/300</p>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Interests</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Add an interest..."
              value={interestInput}
              onChange={e => setInterestInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addInterest(interestInput); } }}
              className="rounded-xl border-border/60 focus:border-primary flex-1"
            />
            <Button
              type="button"
              size="icon"
              onClick={() => addInterest(interestInput)}
              className="rounded-xl gradient-rose border-0 text-white hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          {interests.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {interests.map(interest => (
                <Badge
                  key={interest}
                  variant="secondary"
                  className="rounded-full px-3 py-1 bg-rose-soft text-primary border-0 cursor-pointer"
                  onClick={() => removeInterest(interest)}
                >
                  {interest} <X className="w-3 h-3 ml-1" />
                </Badge>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 mt-1">
            {INTEREST_SUGGESTIONS.filter(s => !interests.includes(s)).slice(0, 6).map(s => (
              <button
                key={s}
                onClick={() => addInterest(s)}
                className="text-xs px-2.5 py-1 rounded-full border border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Photos */}
      <div className="bg-card rounded-2xl shadow-card p-5 space-y-4">
        <h3 className="font-display font-semibold text-foreground">Photos</h3>
        <div className="grid grid-cols-3 gap-3">
          {profile?.photos.map((photo, index) => (
            <div key={index} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
              <img
                src={photo.getDirectURL()}
                alt={`Photo ${index + 1}`}
                className="w-full h-full object-cover"
              />
              {index === 0 && (
                <div className="absolute bottom-1 left-1 bg-primary/90 text-white text-xs px-1.5 py-0.5 rounded-full">
                  Main
                </div>
              )}
            </div>
          ))}
          {newPhotoPreviews.map((preview, index) => (
            <div key={`new-${index}`} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
              <img src={preview} alt={`New photo ${index + 1}`} className="w-full h-full object-cover" />
              <button
                onClick={() => {
                  setNewPhotoFiles(prev => prev.filter((_, i) => i !== index));
                  setNewPhotoPreviews(prev => prev.filter((_, i) => i !== index));
                }}
                className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ))}
          {(profile?.photos.length || 0) + newPhotoFiles.length < 5 && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span className="text-xs">Add</span>
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handlePhotoUpload}
        />
      </div>

      {/* Discovery Preferences */}
      <div className="bg-card rounded-2xl shadow-card p-5 space-y-4">
        <h3 className="font-display font-semibold text-foreground">Discovery Preferences</h3>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Show me</Label>
          <div className="flex gap-2">
            {genderOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setPreferredGender(opt.value)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border ${
                  preferredGender === opt.value
                    ? 'gradient-rose text-white border-transparent'
                    : 'border-border bg-secondary text-foreground hover:border-primary/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">
            Age Range: <span className="text-primary font-semibold">{ageRange[0]} – {ageRange[1]}</span>
          </Label>
          <Slider
            min={18}
            max={80}
            step={1}
            value={ageRange}
            onValueChange={(val) => setAgeRange([val[0], val[1]])}
            className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
          />
        </div>
      </div>

      {/* Privacy */}
      <div className="bg-card rounded-2xl shadow-card p-5 space-y-4">
        <h3 className="font-display font-semibold text-foreground">Privacy</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isVisible ? 'gradient-rose' : 'bg-muted'}`}>
              {isVisible ? (
                <Eye className="w-4 h-4 text-white" />
              ) : (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Profile Visibility</p>
              <p className="text-xs text-muted-foreground">
                {isVisible ? 'Your profile is visible to others' : 'Your profile is hidden'}
              </p>
            </div>
          </div>
          <Switch
            checked={isVisible}
            onCheckedChange={handleVisibilityToggle}
            disabled={updateVisibility.isPending}
          />
        </div>
      </div>

      {/* Save button */}
      <Button
        onClick={handleSave}
        disabled={saveProfile.isPending}
        className="w-full h-12 rounded-2xl gradient-rose border-0 text-white hover:opacity-90 font-semibold text-base"
      >
        {saveProfile.isPending ? (
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Saving...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Save className="w-4 h-4" />
            Save Changes
          </span>
        )}
      </Button>

      <Separator />

      {/* Logout */}
      <Button
        variant="outline"
        onClick={handleLogout}
        className="w-full h-12 rounded-2xl border-destructive/30 text-destructive hover:bg-destructive/5"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
