"use client";

import {
  Archive,
  Check,
  Copy,
  Inbox,
  Mail,
  MailOpen,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { InboxMessageData, InboxStatus } from "@/lib/types";
import { AdminShell } from "./AdminShell";

interface InboxClientProps {
  initialMessages: InboxMessageData[];
  storageDriver: "postgres" | "sqlite-local";
  adminEmail: string;
}

type FilterMode = "all" | "unread" | "read" | "starred" | "archived";

export function InboxClient({
  initialMessages,
  storageDriver,
  adminEmail,
}: InboxClientProps) {
  const [messages, setMessages] = useState<InboxMessageData[]>(initialMessages);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialMessages[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === "unread" && m.status !== "unread") return false;
      if (filter === "read" && m.status !== "read") return false;
      if (filter === "archived" && m.status !== "archived") return false;
      if (filter === "starred" && !m.starred) return false;

      if (!q) return true;
      return `${m.name} ${m.email} ${m.subject} ${m.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [messages, filter, search]);

  const selected = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [messages, selectedId, filtered]
  );

  async function patchMessage(
    id: string,
    patch: { status?: InboxStatus; starred?: boolean }
  ) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
    await fetch(`/api/admin/inbox/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }

  async function removeMessage(id: string) {
    if (!confirm("Permanently delete this message?")) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (selectedId === id) setSelectedId(null);
    await fetch(`/api/admin/inbox/${id}`, { method: "DELETE" });
  }

  function handleSelect(msg: InboxMessageData) {
    setSelectedId(msg.id);
    if (msg.status === "unread") {
      void patchMessage(msg.id, { status: "read" });
    }
  }

  async function copyEmail(id: string, email: string) {
    await navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <AdminShell
      activeTab="inbox"
      unreadCount={unreadCount}
      storageDriver={storageDriver}
      adminEmail={adminEmail}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">CMS Inbox</h1>
            <p className="mt-1 text-sm text-slate-500">
              All contact form submissions stored directly in SQL with instant triage
              and reply tools.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sender, email, subject..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `All (${messages.length})`],
              ["unread", `Unread (${unreadCount})`],
              ["read", "Read"],
              ["starred", "Starred"],
              ["archived", "Archived"],
            ] as [FilterMode, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                filter === key
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Message List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                <Inbox className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                No messages match this filter.
              </div>
            ) : (
              filtered.map((m) => {
                const isSelected = selected?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelect(m)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-blue-500 bg-blue-50/40 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {m.status === "unread" && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                        )}
                        <span className="truncate text-sm font-bold text-slate-900">
                          {m.name}
                        </span>
                      </div>
                      <Star
                        className={`h-3.5 w-3.5 shrink-0 ${
                          m.starred
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </div>
                    <div className="mt-1 truncate text-xs font-semibold text-slate-700">
                      {m.subject}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {m.message}
                    </div>
                    <div className="mt-2 font-mono text-[10px] text-slate-400">
                      {new Date(m.createdAt).toLocaleString()}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail Thread Pane */}
          <div className="lg:col-span-7">
            {selected ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900">
                        {selected.subject}
                      </h2>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {selected.status}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      From <strong>{selected.name}</strong> &lt;{selected.email}&gt;
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                      Received {new Date(selected.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void patchMessage(selected.id, { starred: !selected.starred })
                      }
                      className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
                      title="Toggle star"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          selected.starred
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-500"
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void patchMessage(selected.id, {
                          status: selected.status === "unread" ? "read" : "unread",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <MailOpen className="h-3.5 w-3.5" />
                      <span>
                        {selected.status === "unread" ? "Mark Read" : "Mark Unread"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void patchMessage(selected.id, {
                          status:
                            selected.status === "archived" ? "read" : "archived",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      <span>
                        {selected.status === "archived" ? "Unarchive" : "Archive"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void removeMessage(selected.id)}
                      className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                      title="Delete message"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {selected.message}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Reply via Email</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void copyEmail(selected.id, selected.email)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {copiedId === selected.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy {selected.email}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                Select a message from the left to inspect its full thread.
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
