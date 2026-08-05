import { NextResponse } from 'next/server';
import { generateContentWithImage, generateContent, extractJSON } from '@/lib/gemini';
import { updateDocument, createDocument, getDocument, COLLECTIONS } from '@/lib/firestore';

export async function POST(request) {
  try {
    const body = await request.json();
    const { paperId, imageData, mimeType, extractionType = 'full' } = body;

    // Validate required fields
    if (!paperId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: paperId'
        },
        { status: 400 }
      );
    }

    // Fetch the paper details from database
    const paper = await getDocument(COLLECTIONS.PAPERS, paperId);
    if (!paper) {
      return NextResponse.json(
        {
          success: false,
          error: 'Paper not found'
        },
        { status: 404 }
      );
    }

    let aiResult;

    // Create prompt for question extraction
    const prompt = `You are an expert exam question extractor. Analyze this exam paper content and extract all questions in a structured JSON format.

For each question, extract:
1. questionNumber (e.g., "1", "2(a)", "3(b)(i)")
2. text (the complete question text, including any math equations, formulas, and options)
3. marks (number of marks allocated, as an integer)
4. section (if applicable, e.g., "Section A", "Section B")
5. unit (if mentioned, as a number)
6. topic (the main topic/subject area of the question)
7. subtopic (more specific subtopic if identifiable)
8. type (one of: "Theory", "Numerical", "Derivation", "Diagram", "MCQ", "Short Note", "Code", "Proof")
9. difficulty (estimate as: "Easy", "Medium", or "Hard")

Return the response in this exact JSON format:
{
  "questions": [
    {
      "questionNumber": "1",
      "text": "Question text here",
      "marks": 5,
      "section": "Section A",
      "unit": 1,
      "topic": "Topic name",
      "subtopic": "Subtopic name",
      "type": "Theory",
      "difficulty": "Medium"
    }
  ],
  "metadata": {
    "totalQuestions": 10,
    "totalMarks": 70,
    "detectedSections": ["Section A", "Section B"],
    "detectedUnits": [1, 2, 3]
  }
}

IMPORTANT:
- Extract ALL questions visible in the content
- Be precise with question numbers and marks
- Infer topic and difficulty based on question content
- If a field cannot be determined, omit it or use null
- Ensure valid JSON output`;

    // Extract questions: check if we have LlamaParse content
    if (paper.parsedContent) {
      console.log(`[Extract API] Found LlamaParse markdown. Running text-based extraction...`);
      const fullPrompt = `${prompt}\n\nHere is the parsed exam paper content in Markdown format:\n\n${paper.parsedContent}`;
      aiResult = await generateContent(fullPrompt);
    } else {
      console.log(`[Extract API] No pre-parsed content. Falling back to Gemini Vision...`);
      if (!imageData || !mimeType) {
        return NextResponse.json(
          {
            success: false,
            error: 'Missing required fields for vision OCR: imageData or mimeType'
          },
          { status: 400 }
        );
      }
      aiResult = await generateContentWithImage(prompt, imageData, mimeType);
    }

    if (!aiResult || !aiResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: aiResult ? aiResult.error : 'Failed to extract questions'
        },
        { status: 500 }
      );
    }

    // Parse JSON response
    let extractedData;
    try {
      extractedData = extractJSON(aiResult.content);
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to parse extraction results',
          details: error.message,
          rawContent: aiResult.content
        },
        { status: 500 }
      );
    }

    const { questions = [], metadata = {} } = extractedData;

    // Save extracted questions to Firestore
    const savedQuestions = [];
    for (const question of questions) {
      const questionId = `question_${paperId}_${question.questionNumber.replace(/[^a-zA-Z0-9]/g, '_')}`;

      await createDocument(COLLECTIONS.QUESTIONS, questionId, {
        paperId,
        questionNumber: question.questionNumber,
        text: question.text,
        marks: question.marks || 0,
        section: question.section || null,
        unit: question.unit || null,
        topic: question.topic || null,
        subtopic: question.subtopic || null,
        type: question.type || 'Theory',
        difficulty: question.difficulty || 'Medium'
      });

      savedQuestions.push({
        id: questionId,
        ...question
      });
    }

    // Update paper document with extraction status
    await updateDocument(COLLECTIONS.PAPERS, paperId, {
      processed: true,
      questionsExtracted: questions.length,
      extractionMetadata: metadata,
      status: 'processed'
    });

    return NextResponse.json({
      success: true,
      data: {
        questions: savedQuestions,
        metadata: {
          ...metadata,
          extractedCount: questions.length
        }
      },
      message: `Successfully extracted ${questions.length} questions`
    });

  } catch (error) {
    console.error('Extraction error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to extract questions',
        details: error.message
      },
      { status: 500 }
    );
  }
}
