import { Copy, MessageCircle, Send, Camera, Share2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: {
    id: string;
    title: string;
    price: number;
  };
}

export function ShareModal({ isOpen, onClose, listing }: ShareModalProps) {
  const shareUrl = `${window.location.origin}/listing/${listing.id}`;
  const shareText = `Check out this material on Rekore: ${listing.title} for ₹${listing.price}. View details at: ${shareUrl}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied to clipboard! You can now paste it in an SMS.");
  };

  const shareOptions = [
    {
      name: "Copy Link",
      icon: <Copy className="h-5 w-5" />,
      action: copyToClipboard,
      color: "bg-[#E5EDC4] text-[#1A3124]",
      description: "Paste in SMS or anywhere"
    },
    {
      name: "WhatsApp",
      icon: <MessageCircle className="h-5 w-5" />,
      action: () => window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank"),
      color: "bg-[#E5EDC4] text-[#4D8D40]",
    },
    {
      name: "Telegram",
      icon: <Send className="h-5 w-5" />,
      action: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, "_blank"),
      color: "bg-blue-100 text-blue-500",
    },
    {
      name: "Instagram",
      icon: <Camera className="h-5 w-5" />,
      action: () => {
        copyToClipboard();
        toast.info("Instagram doesn't support direct links. Link copied to clipboard!");
      },
      color: "bg-pink-100 text-pink-600",
    },
    {
      name: "SMS",
      icon: <MessageSquare className="h-5 w-5" />,
      action: () => window.open(`sms:?body=${encodeURIComponent(shareText)}`, "_self"),
      color: "bg-amber-100 text-amber-600",
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[420px] rounded-[32px] p-8 border-[#4D8D40] bg-[#E5EDC4]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-black text-[#1A3124] tracking-tight">Spread the Word</DialogTitle>
          </div>
          <p className="text-xs font-bold text-[#4D8D40] uppercase tracking-widest pt-1">Share this listing with your network</p>
        </DialogHeader>

        <div className="mt-8 space-y-4">
          {shareOptions.map((option) => (
            <button
              key={option.name}
              onClick={option.action}
              className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#E5EDC4] border border-[#4D8D40]/5 hover:bg-[#1A3124]/5 transition-all group shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-sm", option.color)}>
                  {option.icon}
                </div>
                <div className="text-left">
                  <p className="font-black text-[#1A3124] uppercase tracking-widest text-[11px]">{option.name}</p>
                  {option.description && <p className="text-[9px] font-bold text-[#4D8D40] uppercase tracking-widest mt-0.5">{option.description}</p>}
                </div>
              </div>
              <Share2 className="h-4 w-4 text-stone-200 group-hover:text-[#1A3124] transition-colors" />
            </button>
          ))}
        </div>

        <div className="mt-8 p-4 bg-[#E5EDC4]/50 rounded-2xl border border-dashed border-[#4D8D40]/10">
            <p className="text-[9px] font-black text-[#4D8D40] uppercase tracking-[0.2em] mb-2 text-center">Direct Link</p>
            <div className="flex items-center gap-2 overflow-hidden">
                <code className="flex-1 text-[10px] text-[#1A3124] font-mono truncate">{shareUrl}</code>
                <Button variant="ghost" size="sm" onClick={copyToClipboard} className="h-8 w-8 p-0 hover:bg-[#1A3124]/10 text-[#1A3124]">
                    <Copy className="h-3 w-3" />
                </Button>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
