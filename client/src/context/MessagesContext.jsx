import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { get, post } from '../services/api.js';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';
import { ROLES } from '../config/constants.js';

const MessagesContext = createContext(null);

function normalizeConversation(raw, currentUserId) {
  if (!raw) return null;
  const buyer = raw.buyerId && typeof raw.buyerId === 'object' ? raw.buyerId : null;
  const seller = raw.sellerId && typeof raw.sellerId === 'object' ? raw.sellerId : null;
  const pet = raw.petId && typeof raw.petId === 'object' ? raw.petId : null;

  const buyerId = String(buyer?._id ?? raw.buyerId ?? '');
  const sellerId = String(seller?._id ?? raw.sellerId ?? '');
  const isBuyer = buyerId === String(currentUserId);
  const otherRaw = isBuyer ? seller : buyer;

  const petPhotos = (pet?.photos ?? [])
    .map((p) => (typeof p === 'string' ? p : p?.url))
    .filter(Boolean);

  return {
    id: String(raw._id ?? raw.id ?? ''),
    petId: String(pet?._id ?? raw.petId ?? ''),
    pet: pet
      ? {
          id: String(pet._id ?? ''),
          title: pet.title ?? 'Pet',
          photo: petPhotos[0] ?? null,
          listingType: pet.listingType,
          price: pet.price ?? null,
          status: pet.status,
        }
      : null,
    buyerId,
    sellerId,
    otherUser: {
      id: String(otherRaw?._id ?? (isBuyer ? sellerId : buyerId)),
      name: otherRaw?.name ?? (isBuyer ? 'Seller' : 'Buyer'),
      role: otherRaw?.role ?? (isBuyer ? 'seller' : 'buyer'),
      avatarUrl: otherRaw?.avatarUrl ?? '',
    },
    lastMessageText: raw.lastMessageText ?? '',
    lastMessageAt: raw.lastMessageAt ?? raw.updatedAt ?? raw.createdAt,
    unreadCount:
      typeof raw.unreadCount === 'number'
        ? raw.unreadCount
        : isBuyer
          ? raw.unreadByBuyer ?? 0
          : raw.unreadBySeller ?? 0,
  };
}

function normalizeMessage(raw) {
  if (!raw) return null;
  return {
    id: String(raw._id ?? raw.id ?? ''),
    conversationId: String(raw.conversationId ?? ''),
    senderId: String(raw.senderId?._id ?? raw.senderId ?? ''),
    text: raw.text ?? '',
    isRead: Boolean(raw.isRead),
    createdAt: raw.createdAt,
  };
}

const defaultMessagesValue = {
  conversations: [],
  unreadCount: 0,
  loading: false,
  loadConversations: async () => [],
  openConversation: async () => null,
  fetchThread: async () => ({ conversation: null, messages: [] }),
  sendTextMessage: async () => null,
};

export function MessagesProvider({ children }) {
  const { user } = useAuth();
  const { loadAlerts } = useNotifications();
  const [conversations, setConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const prevUnreadRef = useRef(0);

  const canChat = Boolean(user && (user.role === ROLES.BUYER || user.role === ROLES.SELLER));

  const loadConversations = useCallback(async () => {
    if (!canChat) {
      setConversations([]);
      setUnreadCount(0);
      return [];
    }
    setLoading(true);
    try {
      const res = await get('/messages/conversations');
      const list = (res.data?.conversations ?? []).map((c) =>
        normalizeConversation(c, user.id)
      );
      const total = res.data?.totalUnread ?? list.reduce((s, c) => s + c.unreadCount, 0);
      setConversations(list);
      setUnreadCount(total);
      prevUnreadRef.current = total;
      return list;
    } catch {
      return [];
    } finally {
      setLoading(false);
    }
  }, [canChat, user?.id]);

  const openConversation = useCallback(
    async ({ petId, buyerId }) => {
      if (!canChat) return null;
      const body = buyerId ? { petId, buyerId } : { petId };
      const res = await post('/messages/conversations', body);
      const conv = normalizeConversation(res.data, user.id);
      if (conv) {
        setConversations((current) => {
          const exists = current.some((c) => c.id === conv.id);
          return exists ? current.map((c) => (c.id === conv.id ? conv : c)) : [conv, ...current];
        });
      }
      return conv;
    },
    [canChat, user?.id]
  );

  const fetchThread = useCallback(
    async (conversationId) => {
      if (!canChat || !conversationId) return { conversation: null, messages: [] };
      const res = await get(`/messages/conversations/${conversationId}`);
      const conv = normalizeConversation(res.data?.conversation, user.id);
      const msgs = (res.data?.messages ?? []).map(normalizeMessage);

      if (conv) {
        setConversations((current) => {
          const next = current.some((c) => c.id === conv.id)
            ? current.map((c) => (c.id === conv.id ? { ...c, ...conv, unreadCount: 0 } : c))
            : [conv, ...current];
          const total = next.reduce((s, c) => s + (c.unreadCount || 0), 0);
          setUnreadCount(total);
          prevUnreadRef.current = total;
          return next;
        });
      }

      loadAlerts().catch(() => {});
      return { conversation: conv, messages: msgs };
    },
    [canChat, user?.id, loadAlerts]
  );

  const sendTextMessage = useCallback(
    async (conversationId, text) => {
      const res = await post(`/messages/conversations/${conversationId}`, { text });
      const msg = normalizeMessage(res.data);
      if (msg) {
        setConversations((current) => {
          const updated = current.map((c) =>
            c.id === String(conversationId)
              ? { ...c, lastMessageText: msg.text, lastMessageAt: msg.createdAt }
              : c
          );
          return [...updated].sort(
            (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)
          );
        });
      }
      return msg;
    },
    []
  );

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Background poll for unread chat notifications every 30s while tab is visible
  useEffect(() => {
    if (!canChat) return;
    const timer = setInterval(async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const res = await get('/messages/unread-count');
        const nextCount = res.data?.unreadCount ?? 0;
        if (nextCount !== prevUnreadRef.current) {
          prevUnreadRef.current = nextCount;
          setUnreadCount(nextCount);
          loadConversations();
          loadAlerts();
        }
      } catch {
        // ignore background poll errors
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [canChat, loadConversations, loadAlerts]);

  const value = useMemo(
    () => ({
      conversations,
      unreadCount,
      loading,
      loadConversations,
      openConversation,
      fetchThread,
      sendTextMessage,
    }),
    [conversations, unreadCount, loading, loadConversations, openConversation, fetchThread, sendTextMessage]
  );

  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

export function useMessages() {
  const context = useContext(MessagesContext);
  return context ?? defaultMessagesValue;
}
