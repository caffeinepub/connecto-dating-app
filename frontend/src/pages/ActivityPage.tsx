import { useNotifications } from '../hooks/useQueries';
import { useNavigate } from '@tanstack/react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Notification } from '../backend';

function getNotificationIcon(message: string) {
  if (message.toLowerCase().includes('match')) return Heart;
  if (message.toLowerCase().includes('message')) return MessageCircle;
  return Sparkles;
}

function getNotificationColor(message: string) {
  if (message.toLowerCase().includes('match')) return 'gradient-rose';
  if (message.toLowerCase().includes('message')) return 'bg-accent';
  return 'bg-secondary';
}

function NotificationItem({ notification }: { notification: Notification }) {
  const navigate = useNavigate();
  const Icon = getNotificationIcon(notification.message);
  const colorClass = getNotificationColor(notification.message);
  const isMatch = notification.message.toLowerCase().includes('match');
  const timeAgo = formatDistanceToNow(
    new Date(Number(notification.timestamp / BigInt(1_000_000))),
    { addSuffix: true }
  );

  return (
    <div
      className={`flex items-start gap-4 p-4 bg-card rounded-2xl shadow-card hover:shadow-card-lg transition-all animate-fade-in ${isMatch ? 'cursor-pointer' : ''}`}
      onClick={() => {
        // For match notifications, we'd navigate to messages
        // but we don't have the principal in the notification
      }}
    >
      <div className={`w-10 h-10 ${colorClass} rounded-full flex items-center justify-center shrink-0`}>
        <Icon className="w-5 h-5 text-white" fill={isMatch ? 'white' : 'none'} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground leading-relaxed">{notification.message}</p>
        <p className="text-xs text-muted-foreground mt-1">{timeAgo}</p>
      </div>
    </div>
  );
}

export default function ActivityPage() {
  const { data: notifications, isLoading } = useNotifications();

  const sortedNotifications = [...(notifications || [])].sort(
    (a, b) => Number(b.timestamp - a.timestamp)
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Activity</h1>
          <p className="text-muted-foreground text-sm">Your recent events</p>
        </div>
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-20 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Activity</h1>
        <p className="text-muted-foreground text-sm">Your recent events</p>
      </div>

      {sortedNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
          <div className="w-20 h-20 gradient-rose-soft rounded-full flex items-center justify-center mb-6">
            <Bell className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display text-xl font-bold text-foreground mb-2">No activity yet</h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            Start swiping to get matches and messages. Your activity will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedNotifications.map((notification, idx) => (
            <NotificationItem key={idx} notification={notification} />
          ))}
        </div>
      )}
    </div>
  );
}
