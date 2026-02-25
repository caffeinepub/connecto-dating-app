import { format } from 'date-fns';

interface ChatBubbleProps {
  text: string;
  timestamp: bigint;
  isSender: boolean;
}

export default function ChatBubble({ text, timestamp, isSender }: ChatBubbleProps) {
  const date = new Date(Number(timestamp / BigInt(1_000_000)));
  const timeStr = format(date, 'h:mm a');

  return (
    <div className={`flex ${isSender ? 'justify-end' : 'justify-start'} mb-2`}>
      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
          isSender
            ? 'gradient-rose text-white rounded-br-sm'
            : 'bg-secondary text-foreground rounded-bl-sm'
        }`}
      >
        <p className="text-sm leading-relaxed">{text}</p>
        <p className={`text-xs mt-1 ${isSender ? 'text-white/70' : 'text-muted-foreground'} text-right`}>
          {timeStr}
        </p>
      </div>
    </div>
  );
}
