import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Camera, X, Plus, Heart, ChevronRight, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useRegisterUser } from '../hooks/useQueries';
import { Gender } from '../backend';

interface ProfileSetupModalProps {
  onComplete: () => void;
}

const INTEREST_SUGGESTIONS = [
  'Travel', 'Music', 'Cooking', 'Fitness', 'Reading', 'Art', 'Photography',
  'Hiking', 'Movies', 'Gaming', 'Dancing', 'Yoga', 'Coffee', 'Wine', 'Pets',
  'Technology', 'Fashion', 'Sports', 'Meditation', 'Volunteering'
];

const STEPS = ['Basic Info', 'About You', 'Preferences', 'Photos'];

export default function ProfileSetupModal({ onComplete }: ProfileSetupModalProps) {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.other);
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');
  const [preferredGender, setPreferredGender] = useState<Gender>(Gender.other);
  const [ageRange, setAgeRange] = useState<[number, number]>([18, 45]);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const registerUser = useRegisterUser();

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
    const remaining = 5 - photoFiles.length;
    const toAdd = files.slice(0, remaining);

    setPhotoFiles(prev => [...prev, ...toAdd]);
    toAdd.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPhotoPreviews(prev => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotoFiles(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validateStep = () => {
    if (step === 0) {
      if (!displayName.trim()) { toast.error('Please enter your name'); return false; }
      if (!age || parseInt(age) < 18 || parseInt(age) > 100) { toast.error('Please enter a valid age (18-100)'); return false; }
      if (!location.trim()) { toast.error('Please enter your location'); return false; }
    }
    if (step === 1) {
      if (!bio.trim()) { toast.error('Please write a short bio'); return false; }
      if (interests.length === 0) { toast.error('Please add at least one interest'); return false; }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    try {
      await registerUser.mutateAsync({
        displayName: displayName.trim(),
        age: BigInt(parseInt(age)),
        gender,
        bio: bio.trim(),
        interests,
        location: location.trim(),
        preferredGender,
        ageRange: [BigInt(ageRange[0]), BigInt(ageRange[1])],
        photoFiles,
      });
      toast.success('Welcome to Connecto! 🎉');
      onComplete();
    } catch (err) {
      toast.error('Failed to create profile. Please try again.');
    }
  };

  const genderOptions: { value: Gender; label: string }[] = [
    { value: Gender.male, label: 'Man' },
    { value: Gender.female, label: 'Woman' },
    { value: Gender.other, label: 'Other' },
  ];

  return (
    <Dialog open modal>
      <DialogContent className="max-w-md w-full max-h-[90vh] overflow-y-auto rounded-3xl border-0 shadow-card-lg p-0">
        {/* Header */}
        <div className="gradient-rose p-6 rounded-t-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <DialogTitle className="text-white font-display text-xl">Create Your Profile</DialogTitle>
              <DialogDescription className="text-white/80 text-sm">
                Step {step + 1} of {STEPS.length}: {STEPS[step]}
              </DialogDescription>
            </div>
          </div>
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5 bg-white/30 [&>div]:bg-white" />
        </div>

        <div className="p-6 space-y-5">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-2">
                <Label htmlFor="displayName" className="font-medium">Your Name</Label>
                <Input
                  id="displayName"
                  placeholder="What should we call you?"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  className="rounded-xl border-border/60 focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age" className="font-medium">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Your age"
                  min={18}
                  max={100}
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  className="rounded-xl border-border/60 focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-medium">Gender</Label>
                <div className="flex gap-2">
                  {genderOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setGender(opt.value)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                        gender === opt.value
                          ? 'gradient-rose text-white border-transparent shadow-rose-glow'
                          : 'border-border bg-secondary text-foreground hover:border-primary/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location" className="font-medium">Location</Label>
                <Input
                  id="location"
                  placeholder="City, Country"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="rounded-xl border-border/60 focus:border-primary"
                />
              </div>
            </div>
          )}

          {/* Step 1: About You */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-2">
                <Label htmlFor="bio" className="font-medium">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell others about yourself..."
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  rows={4}
                  maxLength={300}
                  className="rounded-xl border-border/60 focus:border-primary resize-none"
                />
                <p className="text-xs text-muted-foreground text-right">{bio.length}/300</p>
              </div>
              <div className="space-y-2">
                <Label className="font-medium">Interests</Label>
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
                        className="rounded-full px-3 py-1 bg-rose-soft text-primary border-0 cursor-pointer hover:bg-rose-soft/80"
                        onClick={() => removeInterest(interest)}
                      >
                        {interest} <X className="w-3 h-3 ml-1" />
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {INTEREST_SUGGESTIONS.filter(s => !interests.includes(s)).slice(0, 8).map(suggestion => (
                    <button
                      key={suggestion}
                      onClick={() => addInterest(suggestion)}
                      className="text-xs px-2.5 py-1 rounded-full border border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
                    >
                      + {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-2">
                <Label className="font-medium">I'm interested in</Label>
                <div className="flex gap-2">
                  {genderOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setPreferredGender(opt.value)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                        preferredGender === opt.value
                          ? 'gradient-rose text-white border-transparent shadow-rose-glow'
                          : 'border-border bg-secondary text-foreground hover:border-primary/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label className="font-medium">
                  Age Range: <span className="text-primary">{ageRange[0]} – {ageRange[1]}</span>
                </Label>
                <Slider
                  min={18}
                  max={80}
                  step={1}
                  value={ageRange}
                  onValueChange={(val) => setAgeRange([val[0], val[1]])}
                  className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>18</span>
                  <span>80</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Photos */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <p className="text-sm text-muted-foreground">
                Add up to 5 photos. Your first photo will be your main profile picture.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
                    <img src={preview} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                    {index === 0 && (
                      <div className="absolute bottom-1.5 left-1.5 bg-primary/90 text-white text-xs px-2 py-0.5 rounded-full">
                        Main
                      </div>
                    )}
                  </div>
                ))}
                {photoFiles.length < 5 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-2xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Camera className="w-6 h-6" />
                    <span className="text-xs">Add Photo</span>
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
          )}

          {/* Navigation */}
          <div className="flex gap-3 pt-2">
            {step > 0 && (
              <Button
                variant="outline"
                onClick={() => setStep(s => s - 1)}
                className="flex-1 rounded-xl"
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button
                onClick={handleNext}
                className="flex-1 rounded-xl gradient-rose border-0 text-white hover:opacity-90"
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={registerUser.isPending}
                className="flex-1 rounded-xl gradient-rose border-0 text-white hover:opacity-90"
              >
                {registerUser.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4 fill-white" /> Start Connecting
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
