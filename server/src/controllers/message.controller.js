import { Conversation } from '../models/Conversation.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { Notification } from '../models/Notification.js';
import { Pet } from '../models/Pet.js';
import { notifyUser } from '../services/notification.service.js';

const CONVERSATION_POPULATE = [
  { path: 'petId', select: 'title photos listingType price status' },
  { path: 'buyerId', select: 'name avatarUrl role' },
  { path: 'sellerId', select: 'name avatarUrl role' },
];

function isParticipant(conversation, userId) {
  const me = String(userId);
  const buyerId = String(conversation.buyerId?._id ?? conversation.buyerId);
  const sellerId = String(conversation.sellerId?._id ?? conversation.sellerId);
  return me === buyerId || me === sellerId;
}

function getUnreadForUser(conversation, userId) {
  const me = String(userId);
  const buyerId = String(conversation.buyerId?._id ?? conversation.buyerId);
  return me === buyerId ? conversation.unreadByBuyer ?? 0 : conversation.unreadBySeller ?? 0;
}

export async function createOrGetConversation(req, res) {
  try {
    const { petId, buyerId: requestedBuyerId } = req.body;
    const me = req.mongoUser.id;
    const myRole = req.mongoUser.role;

    const pet = await Pet.findById(petId).lean();
    if (!pet) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    let buyerId;
    const sellerId = pet.sellerOrShelterId;

    if (myRole === 'buyer') {
      buyerId = me;
    } else if (myRole === 'seller') {
      if (String(pet.sellerOrShelterId) !== String(me)) {
        // A seller inquiring about another seller's pet acts as the buyer in this conversation.
        buyerId = me;
      } else {
        if (!requestedBuyerId) {
          return res.status(400).json({
            success: false,
            message: 'buyerId is required when starting a chat as the seller',
          });
        }
        buyerId = requestedBuyerId;
      }
    } else {
      return res.status(403).json({
        success: false,
        message: 'Only buyers and sellers can participate in pet chats',
      });
    }

    if (String(buyerId) === String(sellerId)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot start a chat with yourself',
      });
    }

    let conversation = await Conversation.findOne({ petId, buyerId, sellerId }).populate(
      CONVERSATION_POPULATE
    );

    if (!conversation) {
      try {
        const created = await Conversation.create({ petId, buyerId, sellerId });
        conversation = await Conversation.findById(created._id).populate(CONVERSATION_POPULATE);
      } catch (err) {
        if (err.code === 11000) {
          conversation = await Conversation.findOne({ petId, buyerId, sellerId }).populate(
            CONVERSATION_POPULATE
          );
        } else {
          throw err;
        }
      }
    }

    return res.json({
      success: true,
      data: conversation,
    });
  } catch (error) {
    console.error('[message.controller] createOrGetConversation error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to open conversation' });
  }
}

export async function listConversations(req, res) {
  try {
    const me = req.mongoUser.id;
    const conversations = await Conversation.find({
      $or: [{ buyerId: me }, { sellerId: me }],
    })
      .populate(CONVERSATION_POPULATE)
      .sort({ lastMessageAt: -1 })
      .lean();

    const mapped = conversations.map((conv) => ({
      ...conv,
      unreadCount: getUnreadForUser(conv, me),
    }));

    const totalUnread = mapped.reduce((sum, c) => sum + c.unreadCount, 0);

    return res.json({
      success: true,
      data: {
        conversations: mapped,
        totalUnread,
      },
    });
  } catch (error) {
    console.error('[message.controller] listConversations error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to load conversations' });
  }
}

export async function getConversationMessages(req, res) {
  try {
    const me = req.mongoUser.id;
    const conversation = await Conversation.findById(req.params.id).populate(
      CONVERSATION_POPULATE
    );

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    if (!isParticipant(conversation, me)) {
      return res.status(403).json({ success: false, message: 'Forbidden: not your conversation' });
    }

    const isBuyer = String(conversation.buyerId?._id ?? conversation.buyerId) === String(me);
    const unreadField = isBuyer ? 'unreadByBuyer' : 'unreadBySeller';

    await Promise.all([
      ChatMessage.updateMany(
        { conversationId: conversation._id, senderId: { $ne: me }, isRead: false },
        { isRead: true }
      ),
      Conversation.updateOne({ _id: conversation._id }, { $set: { [unreadField]: 0 } }),
      Notification.updateMany(
        {
          userId: me,
          type: 'newMessage',
          link: `/messages/${conversation._id}`,
          isRead: false,
        },
        { isRead: true }
      ),
    ]);

    const messages = await ChatMessage.find({ conversationId: conversation._id })
      .sort({ createdAt: 1 })
      .limit(200)
      .lean();

    return res.json({
      success: true,
      data: {
        conversation: {
          ...conversation.toObject(),
          [unreadField]: 0,
          unreadCount: 0,
        },
        messages,
      },
    });
  } catch (error) {
    console.error('[message.controller] getConversationMessages error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to load messages' });
  }
}

export async function sendMessage(req, res) {
  try {
    const me = req.mongoUser.id;
    const { text } = req.body;

    const conversation = await Conversation.findById(req.params.id).populate(
      CONVERSATION_POPULATE
    );

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    if (!isParticipant(conversation, me)) {
      return res.status(403).json({ success: false, message: 'Forbidden: not your conversation' });
    }

    const message = await ChatMessage.create({
      conversationId: conversation._id,
      senderId: me,
      text,
    });

    const isBuyer = String(conversation.buyerId?._id ?? conversation.buyerId) === String(me);
    const recipientId = isBuyer
      ? conversation.sellerId?._id ?? conversation.sellerId
      : conversation.buyerId?._id ?? conversation.buyerId;
    const recipientUnreadField = isBuyer ? 'unreadBySeller' : 'unreadByBuyer';

    await Conversation.updateOne(
      { _id: conversation._id },
      {
        $set: {
          lastMessageText: text.slice(0, 120),
          lastMessageAt: message.createdAt,
          lastSenderId: me,
        },
        $inc: { [recipientUnreadField]: 1 },
      }
    );

    const preview = text.length > 80 ? `${text.slice(0, 77)}...` : text;
    const petTitle = conversation.petId?.title ? ` (${conversation.petId.title})` : '';

    // Notify recipient via in-app notification + FCM push (fire and forget)
    notifyUser({
      userId: recipientId,
      type: 'newMessage',
      title: `New message from ${req.mongoUser.name}${petTitle}`,
      body: preview,
      link: `/messages/${conversation._id}`,
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      data: message,
      message: 'Message sent',
    });
  } catch (error) {
    console.error('[message.controller] sendMessage error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to send message' });
  }
}

export async function getUnreadMessageCount(req, res) {
  try {
    const me = req.mongoUser.id;
    const conversations = await Conversation.find({
      $or: [{ buyerId: me }, { sellerId: me }],
    })
      .select('buyerId unreadByBuyer unreadBySeller')
      .lean();

    const unreadCount = conversations.reduce(
      (sum, conv) => sum + getUnreadForUser(conv, me),
      0
    );

    return res.json({ success: true, data: { unreadCount } });
  } catch (error) {
    console.error('[message.controller] getUnreadMessageCount error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to get unread count' });
  }
}
