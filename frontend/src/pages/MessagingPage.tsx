import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useMessages, useSendMessage, useGetUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import ChatBubble from '../components/ChatBubble';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Send, Heart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Principal } from '@dfinity/principal';
import { toast } from 'sonner';

export default function MessagingPage() {
  const { userId } = useParams({ from: '/messages/$userId' });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const [messageText, setMessageText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  let chatPrincipal: Principal | null = null;
  try {
    chatPrincipal = Principal.fromText(userId);
  } catch {
    chatPrincipal = null;
  }

  const { data: messages, isLoading: messagesLoading } = useMessages(chatPrincipal);
  const { data: otherProfile, isLoading: profileLoading } = useGetUserProfile(chatPrincipal);
  const sendMessage = useSendMessage();

  const myPrincipal = identity?.getPrincipal().toString();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!messageText.trim() || !chatPrincipal) return;
    const text = messageText.trim();
    setMessageText('');
    try {
      await sendMessage.mutateAsync({ receiver: chatPrincipal, text });
    } catch {
      toast.error('Failed to send message. Make sure you are matched with this user.');
      setMessageText(text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const photoUrl = otherProfile?.photos && otherProfile.photos.length > 0
    ? otherProfile.photos[0].getDirectURL()
    : undefined;

  const initials = otherProfile?.displayName
    ? otherProfile.displayName.slice(0, 2).toUpperCase()
    : '??';

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] -mx-4 -my-6">
      {/* Chat header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: '/matches' })}
          className="rounded-xl shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>

        <Avatar className="w-10 h-10">
          <AvatarImage src={photoUrl} alt={otherProfile?.displayName} />
          <AvatarFallback className="gradient-rose text-white font-semibold text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          {profileLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <>
              <h2 className="font-semibold text-foreground truncate">
                {otherProfile?.displayName || 'Unknown'}
              </h2>
              {otherProfile?.location && (
                <p className="text-xs text-muted-foreground">{otherProfile.location}</p>
              )}
            </>
          )}
        </div>

        <div className="w-8 h-8 gradient-rose rounded-full flex items-center justify-center">
          <Heart className="w-4 h-4 text-white fill-white" />
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
      >
        {messagesLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                <Skeleton className={`h-10 rounded-2xl ${i % 2 === 0 ? 'w-40' : 'w-52'}`} />
              </div>
            ))}
          </div>
        ) : messages && messages.length > 0 ? (
          messages.map((msg) => (
            <ChatBubble
              key={msg.id.toString()}
              text={msg.text}
              timestamp={msg.timestamp}
              isSender={msg.sender.toString() === myPrincipal}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-16 h-16 gradient-rose rounded-full flex items-center justify-center mb-4 animate-pulse-heart">
              <Heart className="w-8 h-8 text-white fill-white" />
            </div>
            <p className="font-display text-lg font-semibold text-foreground mb-1">
              Say hello! 👋
            </p>
            <p className="text-sm text-muted-foreground">
              Start the conversation with {otherProfile?.displayName || 'your match'}
            </p>
          </div>
        )}
      </div>

      {/* Message input */}
      <div className="px-4 py-3 bg-card border-t border-border">
        <div className="flex gap-2">
          <Input
            placeholder="Type a message..."
            value={messageText}
            onChange={e => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 rounded-2xl border-border/60 focus:border-primary"
          />
          <Button
            onClick={handleSend}
            disabled={!messageText.trim() || sendMessage.isPending}
            size="icon"
            className="rounded-2xl gradient-rose border-0 text-white hover:opacity-90 w-11 h-11 shrink-0"
          >
            {sendMessage.isPending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
