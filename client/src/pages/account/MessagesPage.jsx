import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Flag, MessageSquare, Send } from 'lucide-react';
import ReportUserModal from '@/components/common/ReportUserModal';
import { Avatar, Badge, Button, EmptyState, ListSkeleton, PageHeader, Spinner } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useMessages } from '@/context/MessagesContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';
import { formatDateTime, timeAgo } from '@/utils/format';

export default function MessagesPage() {
  useDocumentTitle('Messages');
  const { id: activeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { conversations, loading, loadConversations, fetchThread, sendTextMessage } = useMessages();
  const toast = useToast();

  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const endRef = useRef(null);
  const prevMsgCountRef = useRef(0);

  // Ensure conversations are loaded on entry
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load and poll the active conversation thread
  useEffect(() => {
    if (!activeId) {
      setActiveConversation(null);
      setMessages([]);
      prevMsgCountRef.current = 0;
      return;
    }

    let cancelled = false;

    async function load(showSpinner = false) {
      if (showSpinner) setThreadLoading(true);
      try {
        const data = await fetchThread(activeId);
        if (!cancelled) {
          setActiveConversation(data.conversation);
          setMessages(data.messages);
        }
      } catch {
        if (!cancelled && showSpinner) {
          toast.error('Could not load this conversation.');
        }
      } finally {
        if (!cancelled && showSpinner) setThreadLoading(false);
      }
    }

    load(true);
    const timer = setInterval(() => load(false), 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activeId, fetchThread, toast]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > prevMsgCountRef.current) {
      endRef.current?.scrollIntoView({ behavior: 'auto' });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length]);

  async function handleSend(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !activeId || sending) return;

    setSending(true);
    try {
      const sent = await sendTextMessage(activeId, trimmed);
      if (sent) {
        setMessages((current) => [...current, sent]);
        setText('');
      }
    } catch (err) {
      toast.error(err.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Messages"
        description="Text-only chat between buyers and sellers about pet listings."
      />

      {loading && conversations.length === 0 && !activeId ? (
        <ListSkeleton count={4} />
      ) : !loading && conversations.length === 0 && !activeId ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Open any pet listing and choose Chat with seller to start a conversation."
        >
          <Button to={ROUTES.pets}>Browse pets</Button>
        </EmptyState>
      ) : (
        <div className="grid overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-[20rem_1fr]">
          {/* Conversation list */}
          <aside
            className={cn(
              'min-w-0 border-b border-slate-200 lg:border-b-0 lg:border-r',
              activeId ? 'hidden lg:block' : 'block'
            )}
          >
            <div className="border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Conversations ({conversations.length})
              </h2>
            </div>
            <ul className="max-h-[34rem] divide-y divide-slate-100 overflow-y-auto">
              {conversations.map((conv) => {
                const selected = conv.id === activeId;
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.conversation(conv.id))}
                      className={cn(
                        'flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50',
                        selected && 'bg-primary-50'
                      )}
                    >
                      <Avatar name={conv.otherUser.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {conv.otherUser.name}
                          </p>
                          {conv.unreadCount > 0 && (
                            <span className="shrink-0 rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        {conv.pet && (
                          <p className="truncate text-xs font-medium text-primary-700">
                            {conv.pet.title}
                          </p>
                        )}
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {conv.lastMessageText || 'No messages yet'}
                        </p>
                        {conv.lastMessageAt && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {timeAgo(conv.lastMessageAt)}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Active thread */}
          <section
            className={cn(
              'flex min-w-0 min-h-[22rem] flex-col sm:min-h-[28rem]',
              !activeId ? 'hidden lg:flex' : 'flex'
            )}
          >
            {!activeId ? (
              <div className="flex flex-1 items-center justify-center p-8 text-center">
                <div>
                  <MessageSquare className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
                  <p className="mt-3 font-medium text-slate-700">Select a conversation</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Choose a thread on the left to read or send text messages.
                  </p>
                </div>
              </div>
            ) : threadLoading ? (
              <div className="flex flex-1 items-center justify-center p-8">
                <Spinner label="Loading messages…" />
              </div>
            ) : !activeConversation ? (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-slate-500">
                Conversation not found.
              </div>
            ) : (
              <>
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Link
                      to={ROUTES.messages}
                      aria-label="Back to conversations"
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
                    >
                      <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                    </Link>
                    <Avatar name={activeConversation.otherUser.name} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold text-slate-900">
                          {activeConversation.otherUser.name}
                        </p>
                        <Badge tone="slate">
                          {activeConversation.otherUser.role === 'seller' ? 'Seller' : 'Buyer'}
                        </Badge>
                      </div>
                      {activeConversation.pet && (
                        <Link
                          to={ROUTES.petDetails(activeConversation.pet.id)}
                          className="block truncate text-xs font-medium text-primary-700 hover:underline"
                        >
                          About: {activeConversation.pet.title}
                        </Link>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="dangerOutline"
                    onClick={() => setReportOpen(true)}
                  >
                    <Flag className="h-4 w-4" aria-hidden="true" />
                    Report
                  </Button>
                </header>

                <div className="max-h-[55dvh] flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3 sm:max-h-[26rem] sm:p-4">
                  {messages.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-500">
                      Say hello! Ask about the pet&apos;s health, temperament, or arrange a visit.
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const mine = msg.senderId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}
                        >
                          <div
                            className={cn(
                              'max-w-[80%] whitespace-pre-wrap break-words rounded-xl px-3.5 py-2.5 text-sm',
                              mine
                                ? 'bg-primary-600 text-white'
                                : 'border border-slate-200 bg-white text-slate-900'
                            )}
                          >
                            {msg.text}
                          </div>
                          <span className="mt-1 px-1 text-[11px] text-slate-400">
                            {formatDateTime(msg.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <form onSubmit={handleSend} className="border-t border-slate-200 bg-white p-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      maxLength={1000}
                      placeholder="Write a text message…"
                      aria-label="Message text"
                      className="h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none"
                    />
                    <Button
                      type="submit"
                      disabled={!text.trim()}
                      loading={sending}
                      className="h-11 shrink-0 px-3 sm:px-4"
                    >
                      {!sending && <Send className="h-4 w-4" aria-hidden="true" />}
                      <span className="hidden min-[380px]:inline">{sending ? 'Sending…' : 'Send'}</span>
                    </Button>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Text messages only — image or file attachments are disabled.
                  </p>
                </form>
              </>
            )}
          </section>
        </div>
      )}
      {activeConversation && (
        <ReportUserModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          reportedUserId={activeConversation.otherUser.id}
          reportedUserName={activeConversation.otherUser.name}
          context="chat"
          conversationId={activeConversation.id}
          petId={activeConversation.pet?.id}
          subjectLabel={`chat with ${activeConversation.otherUser.name}`}
        />
      )}
    </>
  );
}
