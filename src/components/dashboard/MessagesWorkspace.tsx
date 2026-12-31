"use client";

import { useState, type FormEvent } from "react";
import { MessageSquare, Paperclip, Send } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { timeAgo } from "@/lib/config";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export default function MessagesWorkspace() {
  const toast = useToast();
  const me = useSafeQuery<any>(api.users.me, {});
  const conversations = useSafeQuery<any[]>(api.messages.listConversations, {});
  const [activeId, setActiveId] = useState<string | null>(null);
  const selectedId = activeId ?? conversations?.[0]?._id ?? null;
  const messages = useSafeQuery<any[]>(
    api.messages.listMessages,
    selectedId ? { conversationId: selectedId } : "skip",
  );
  const sendMessage = useSafeMutation(api.messages.send);
  const generateUploadUrl = useSafeMutation(api.storage.generateUploadUrl);

  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedId || !draft.trim()) return;
    setSending(true);
    try {
      await sendMessage({ conversationId: selectedId, body: draft.trim() });
      setDraft("");
    } catch (err: any) {
      toast.error("Failed to send", err?.message);
    } finally {
      setSending(false);
    }
  };

  const handleAttachment = async (file: File) => {
    if (!selectedId) return;
    try {
      const uploadUrl = await generateUploadUrl({});
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await res.json();
      await sendMessage({
        conversationId: selectedId,
        body: `Attached: ${file.name}`,
        attachments: [{ name: file.name, url: "", storageId }],
      });
      toast.success("File sent", file.name);
    } catch (err: any) {
      toast.error("Upload failed", err?.message ?? "Connect Convex storage first.");
    }
  };

  if (!conversations || conversations.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No conversations yet"
        description="Start a chat from any freelancer profile, or accept a proposal / place an order to open a real-time room automatically."
      />
    );
  }

  return (
    <div className="grid min-h-[560px] grid-cols-1 overflow-hidden rounded-[2rem] border border-white/10 bg-panel md:grid-cols-[300px_1fr]">
      {/* Conversation list */}
      <div className="border-b border-white/10 md:border-b-0 md:border-r">
        <div className="border-b border-white/10 px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent-soft">
          Active Threads ({conversations.length})
        </div>
        <div className="max-h-[480px] divide-y divide-white/5 overflow-y-auto ctrl-scroll">
          {conversations.map((conv) => {
            const active = conv._id === selectedId;
            return (
              <button
                key={conv._id}
                type="button"
                onClick={() => setActiveId(conv._id)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-4 text-left transition-colors",
                  active ? "bg-accent/20" : "hover:bg-white/5",
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/25 font-display text-sm font-bold text-accent-soft">
                  {conv.otherUser?.name?.[0] ?? "C"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-white">
                      {conv.otherUser?.name ?? conv.title ?? "Conversation"}
                    </span>
                    <span className="shrink-0 text-[10px] text-neutral-500">
                      {timeAgo(conv.lastMessageAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-neutral-400">
                    {conv.lastMessage}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Message stream */}
      <div className="flex flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 ctrl-scroll">
          {(messages ?? []).map((m) => {
            const isMine = me && m.senderId === me._id;
            return (
              <div
                key={m._id}
                className={cn("flex", isMine ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[75%] rounded-2xl px-4 py-3 text-sm",
                    isMine
                      ? "bg-accent text-white"
                      : "border border-white/10 bg-surface text-neutral-200",
                  )}
                >
                  {!isMine && (
                    <div className="mb-1 text-[10px] font-semibold text-accent-soft">
                      {m.senderName}
                    </div>
                  )}
                  <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
                  <div
                    className={cn(
                      "mt-1 text-[10px]",
                      isMine ? "text-white/70" : "text-neutral-500",
                    )}
                  >
                    {timeAgo(m.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
          {messages?.length === 0 && (
            <p className="pt-20 text-center text-sm text-neutral-500">
              No messages yet — say hello!
            </p>
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-white/10 bg-surface/60 p-4"
        >
          <label
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-300 transition-colors hover:border-accent-soft hover:text-white"
            title="Attach file"
          >
            <Paperclip className="h-4 w-4" />
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleAttachment(file);
              }}
            />
          </label>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a real-time message…"
            className="flex-1 rounded-full border border-white/10 bg-panel px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-all hover:bg-accent-hover disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
