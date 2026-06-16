import MessageListSidebar from "@/components/layout/MessageListSidebar";
import { MessageSquare } from "lucide-react";
import { EcoChatIcon } from "@/components/shared/CustomIcons";

export default function MessagesPage() {
  return (
    <div className="flex h-[calc(100vh-64px)] bg-background overflow-hidden">
      {/* Messages Sidebar (Visible on both, behaves as a full list on mobile) */}
      <MessageListSidebar />

      {/* Desktop Chat Placeholder View */}
      <div className="hidden md:flex flex-1 flex-col items-center justify-center text-center p-8 bg-background">
        <div className="h-32 w-32 bg-transparent flex items-center justify-center mb-4">
          <EcoChatIcon className="h-28 w-28 drop-shadow-sm" />
        </div>
        <h3 className="text-2xl font-black text-[#1A3124] tracking-tight">Select a conversation</h3>
        <p className="text-sm text-[#4D8D40] font-medium mt-2 max-w-xs leading-normal">
          Pick a buying or selling inquiry from the list on the left to start negotiating!
        </p>
      </div>
    </div>
  );
}
