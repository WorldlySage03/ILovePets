import { chatProxy } from '../services/chat.service.js';

export async function chat(req, res) {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        success: false,
        message: 'messages array is required',
      });
    }

    const result = await chatProxy({ messages });

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('[chat.controller] chat error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Chatbot unavailable',
    });
  }
}
