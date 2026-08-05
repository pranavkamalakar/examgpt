import { NextResponse } from 'next/server';
import { chat, generateContent } from '@/lib/gemini';
import { generateChatWithGroq } from '@/lib/groq';
import {
  createDocument,
  updateDocument,
  getDocument,
  COLLECTIONS
} from '@/lib/firestore';
import { chatMessageSchema, validate } from '@/lib/validations';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      conversationId,
      message,
      userId,
      context = {}
    } = body;

    // Validate message
    const validation = validate(chatMessageSchema, {
      conversationId,
      message,
      context
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: validation.error
        },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: userId'
        },
        { status: 400 }
      );
    }

    // Get or create conversation
    let conversation;
    let messages = [];

    if (conversationId) {
      // Fetch existing conversation
      conversation = await getDocument(COLLECTIONS.CHAT_CONVERSATIONS, conversationId);
      if (!conversation) {
        return NextResponse.json(
          {
            success: false,
            error: 'Conversation not found'
          },
          { status: 404 }
        );
      }
      messages = conversation.messages || [];
    } else {
      // Create new conversation
      const newConversationId = `conv_${userId}_${Date.now()}`;
      await createDocument(COLLECTIONS.CHAT_CONVERSATIONS, newConversationId, {
        userId,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        context,
        messages: [],
        lastMessageAt: new Date().toISOString()
      });

      conversation = {
        id: newConversationId,
        userId,
        context,
        messages: []
      };
    }

    // Add user message to history
    messages.push({
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    });

    // Build system prompt based on context
    let systemPrompt = `You are ExamGPT, an AI assistant specialized in helping students prepare for exams. You provide clear, concise, and accurate answers to questions about exam preparation, study techniques, and subject matter.

Key guidelines:
- Be helpful, supportive, and encouraging
- Provide structured, easy-to-understand explanations
- Use examples when explaining concepts
- If asked about specific exam questions, provide detailed solutions
- For study advice, give actionable and practical tips
- Support mathematical equations and formulas when needed`;

    // Add context-specific information
    if (context.type === 'subject' && context.subjectId) {
      systemPrompt += `\n\nContext: The student is asking about a specific subject. Tailor your responses to this subject matter.`;
    } else if (context.type === 'question' && context.questionId) {
      systemPrompt += `\n\nContext: The student is asking about a specific exam question. Provide a detailed solution and explanation.`;
    } else if (context.type === 'paper' && context.paperId) {
      systemPrompt += `\n\nContext: The student is asking about an exam paper. Help them understand the paper structure and provide guidance.`;
    }

    // Generate AI response: prefer Groq if GROQ_API_KEY is available, fallback to Gemini
    let aiResponse;
    if (process.env.GROQ_API_KEY) {
      aiResponse = await generateChatWithGroq(messages, systemPrompt);
    } else {
      aiResponse = await chat(messages, systemPrompt);
    }

    if (!aiResponse || !aiResponse.success) {
      return NextResponse.json(
        {
          success: false,
          error: aiResponse ? aiResponse.error : 'Failed to generate AI response'
        },
        { status: 500 }
      );
    }

    // Add AI response to messages
    messages.push({
      role: 'assistant',
      content: aiResponse.content,
      timestamp: new Date().toISOString()
    });

    // Update conversation in Firestore
    await updateDocument(COLLECTIONS.CHAT_CONVERSATIONS, conversation.id, {
      messages,
      lastMessageAt: new Date().toISOString(),
      messageCount: messages.length
    });

    return NextResponse.json({
      success: true,
      data: {
        conversationId: conversation.id,
        message: aiResponse.content,
        messages: messages,
        context
      }
    });

  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process chat message',
        details: error.message
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    if (!conversationId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required parameter: conversationId'
        },
        { status: 400 }
      );
    }

    // Fetch conversation
    const conversation = await getDocument(COLLECTIONS.CHAT_CONVERSATIONS, conversationId);

    if (!conversation) {
      return NextResponse.json(
        {
          success: false,
          error: 'Conversation not found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        conversationId: conversation.id,
        messages: conversation.messages || [],
        context: conversation.context || {},
        title: conversation.title,
        lastMessageAt: conversation.lastMessageAt
      }
    });

  } catch (error) {
    console.error('Chat retrieval error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve conversation',
        details: error.message
      },
      { status: 500 }
    );
  }
}
