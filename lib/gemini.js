import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get model instance
function getModel(modelName = 'gemini-1.5-flash') {
  return genAI.getGenerativeModel({ model: modelName });
}

// Generate content with text prompt
export async function generateContent(prompt, systemPrompt = null) {
  try {
    const model = getModel();

    const fullPrompt = systemPrompt
      ? `${systemPrompt}\n\n${prompt}`
      : prompt;

    const result = await model.generateContent(fullPrompt);
    const response = result.response;
    const text = response.text();

    return {
      success: true,
      content: text
    };
  } catch (error) {
    console.error('Error generating content:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Generate content with image
export async function generateContentWithImage(prompt, imageData, mimeType) {
  try {
    const model = getModel('gemini-1.5-flash');

    const imagePart = {
      inlineData: {
        data: imageData,
        mimeType: mimeType
      }
    };

    const result = await model.generateContent([prompt, imagePart]);
    const response = result.response;
    const text = response.text();

    return {
      success: true,
      content: text
    };
  } catch (error) {
    console.error('Error generating content with image:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Extract JSON from response
export function extractJSON(text) {
  try {
    // Try to find JSON in code blocks
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) ||
                     text.match(/```\n([\s\S]*?)\n```/);

    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }

    // Try to parse the entire text as JSON
    return JSON.parse(text);
  } catch (error) {
    console.error('Error extracting JSON:', error);

    // Try to find JSON object in text
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      try {
        return JSON.parse(objectMatch[0]);
      } catch (e) {
        throw new Error('Could not parse JSON from response');
      }
    }

    throw new Error('No valid JSON found in response');
  }
}

// Generate with retries
export async function generateWithRetry(
  promptFn,
  maxRetries = 3,
  delay = 1000
) {
  let lastError;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await promptFn();
      if (result.success) {
        return result;
      }
      lastError = result.error;
    } catch (error) {
      lastError = error;
    }

    if (i < maxRetries - 1) {
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }

  return {
    success: false,
    error: lastError || 'Max retries exceeded'
  };
}

// Chat with context
export async function chat(messages, systemPrompt = null) {
  try {
    const model = getModel();

    // Format messages for Gemini
    const formattedMessages = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // Add system prompt as first message if provided
    if (systemPrompt) {
      formattedMessages.unshift({
        role: 'user',
        parts: [{ text: systemPrompt }]
      });
      formattedMessages.splice(1, 0, {
        role: 'model',
        parts: [{ text: 'Understood. I will follow these instructions.' }]
      });
    }

    const chat = model.startChat({
      history: formattedMessages.slice(0, -1)
    });

    const lastMessage = formattedMessages[formattedMessages.length - 1];
    const result = await chat.sendMessage(lastMessage.parts[0].text);
    const response = result.response;
    const text = response.text();

    return {
      success: true,
      content: text
    };
  } catch (error) {
    console.error('Error in chat:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Stream generate content
export async function streamGenerateContent(prompt, onChunk) {
  try {
    const model = getModel();
    const result = await model.generateContentStream(prompt);

    let fullText = '';

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      fullText += chunkText;

      if (onChunk) {
        onChunk(chunkText, fullText);
      }
    }

    return {
      success: true,
      content: fullText
    };
  } catch (error) {
    console.error('Error streaming content:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default {
  generateContent,
  generateContentWithImage,
  extractJSON,
  generateWithRetry,
  chat,
  streamGenerateContent
};
