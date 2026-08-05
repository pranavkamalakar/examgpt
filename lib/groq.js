// lib/groq.js

/**
 * Generates chat responses using the Groq API.
 * 
 * @param {Array} messages - List of chat messages in format [{ role: 'user'|'assistant', content: string }]
 * @param {string|null} systemPrompt - Optional system prompt
 * @param {string} model - Groq model to use (default: llama-3.3-70b-versatile)
 * @returns {Promise<{success: boolean, content?: string, error?: string}>}
 */
export async function generateChatWithGroq(messages, systemPrompt = null, model = 'llama-3.3-70b-versatile') {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey.startsWith('your_')) {
      throw new Error('GROQ_API_KEY environment variable is not configured with a valid key.');
    }

    const formattedMessages = [];
    if (systemPrompt) {
      formattedMessages.push({ role: 'system', content: systemPrompt });
    }

    // Format messages for OpenAI/Groq standard format
    formattedMessages.push(...messages.map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    })));

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: formattedMessages,
        temperature: 0.5,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    return {
      success: true,
      content,
    };
  } catch (error) {
    console.error('Error generating content with Groq:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Perform Vision OCR / Document Extraction using Groq Vision models
 * 
 * @param {string} prompt - Prompt instruction
 * @param {string} base64Image - Base64 encoded image
 * @param {string} model - Groq Vision model (default: llama-3.2-11b-vision-preview)
 */
export async function generateVisionWithGroq(prompt, base64Image, model = 'llama-3.2-11b-vision-preview') {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey.startsWith('your_')) {
      throw new Error('GROQ_API_KEY environment variable is not configured.');
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: base64Image.startsWith('data:') ? base64Image : `data:image/jpeg;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        temperature: 0.2,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq Vision API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    return {
      success: true,
      content,
    };
  } catch (error) {
    console.error('Error in Groq Vision:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}
