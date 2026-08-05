import { NextResponse } from 'next/server';
import { getDocuments, createDocument, COLLECTIONS, where, orderBy } from '@/lib/firestore';
import { generatePredictions, generateMockPaper } from '@/lib/prediction-engine';
import { generateChatWithGroq } from '@/lib/groq';

export async function POST(request) {
  try {
    const body = await request.json();
    const { subjectId, subjectName, userId, currentYear, targetMarks = 70, generateMock = false } = body;

    const targetSubject = subjectName || subjectId;
    if (!targetSubject) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: subjectName or subjectId'
        },
        { status: 400 }
      );
    }

    // 1. Fetch papers for the exact same subject
    const papers = await getDocuments(COLLECTIONS.PAPERS, [
      where('processed', '==', true)
    ]);

    // Filter papers belonging to the target subject (case-insensitive & whitespace trimmed)
    const matchingPapers = papers.filter((p) => {
      const pSub = (p.subject || p.subjectName || '').toLowerCase().trim();
      const targetSub = targetSubject.toLowerCase().trim();
      return pSub === targetSub || pSub.includes(targetSub) || targetSub.includes(pSub);
    });

    // Enforce Minimum 3 Papers of the SAME Subject Rule
    if (matchingPapers.length < 3) {
      return NextResponse.json(
        {
          success: false,
          error: `Prediction requires at least 3 question papers of the exact SAME subject. Currently found ${matchingPapers.length}/3 processed papers for "${targetSubject}". Please upload ${3 - matchingPapers.length} more paper(s) for this subject.`,
          requiredPapers: 3,
          currentCount: matchingPapers.length,
          subjectName: targetSubject
        },
        { status: 400 }
      );
    }

    // 2. Groq AI Subject Homogeneity Check
    // Ensure all 3+ papers actually belong to the exact same subject
    const paperSummaries = matchingPapers.map((p, idx) => `Paper ${idx + 1}: Subject="${p.subject || 'Unknown'}", Title="${p.title || 'Untitled'}", Year="${p.year || 'Unknown'}"`).join('\n');
    
    const homogeneityCheckPrompt = `You are a strict academic reviewer. Analyze the following uploaded question papers and determine if they all belong to the EXACT SAME academic subject or course.

Uploaded Papers:
${paperSummaries}

Respond ONLY in JSON format:
{
  "isSameSubject": boolean,
  "detectedSubject": string,
  "confidence": number,
  "reasoning": string
}`;

    const aiCheck = await generateChatWithGroq(
      [{ role: 'user', content: homogeneityCheckPrompt }],
      'You are a JSON-only evaluation API.'
    );

    if (aiCheck.success && aiCheck.content) {
      try {
        const jsonMatch = aiCheck.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const evalResult = JSON.parse(jsonMatch[0]);
          if (evalResult.isSameSubject === false) {
            return NextResponse.json(
              {
                success: false,
                error: `AI Subject Validation Failed: The uploaded papers belong to different subjects (${evalResult.reasoning}). Please ensure all 3+ papers belong to the exact same subject.`,
                details: evalResult
              },
              { status: 400 }
            );
          }
        }
      } catch (e) {
        console.warn('Could not parse AI homogeneity JSON, proceeding with database subject match');
      }
    }

    // 3. Fetch all questions for the matching papers
    const matchingPaperIds = matchingPapers.map(p => p.id);
    const allQuestions = await getDocuments(COLLECTIONS.QUESTIONS, []);
    const questions = allQuestions.filter(q => matchingPaperIds.includes(q.paperId));

    if (questions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Found ${matchingPapers.length} papers for "${targetSubject}", but no extracted questions were found. Please process paper questions.`
        },
        { status: 404 }
      );
    }

    // Add paper info to questions
    const enrichedQuestions = questions.map(q => {
      const paper = matchingPapers.find(p => p.id === q.paperId);
      return {
        ...q,
        year: paper?.year || new Date().getFullYear(),
        subjectId: targetSubject
      };
    });

    // 4. Generate predictions using prediction engine
    const year = currentYear || new Date().getFullYear();
    const predictions = generatePredictions(enrichedQuestions, year);

    // Generate mock paper if requested
    let mockPaper = null;
    if (generateMock) {
      mockPaper = generateMockPaper(predictions, targetMarks);
    }

    // Save predictions to Firestore
    const predictionId = `prediction_${targetSubject.replace(/\s+/g, '_')}_${userId || 'global'}_${Date.now()}`;
    await createDocument(COLLECTIONS.PREDICTIONS, predictionId, {
      subjectId: targetSubject,
      subjectName: targetSubject,
      userId: userId || null,
      year,
      topicProbabilities: predictions.topicProbabilities,
      predictedQuestions: predictions.predictedQuestions,
      summary: predictions.summary,
      totalPapersAnalyzed: matchingPapers.length,
      generatedAt: predictions.generatedAt,
      mockPaper: mockPaper || null
    });

    return NextResponse.json({
      success: true,
      data: {
        predictionId,
        predictions: {
          topicProbabilities: predictions.topicProbabilities,
          predictedQuestions: predictions.predictedQuestions.slice(0, 15),
          summary: predictions.summary
        },
        mockPaper,
        stats: {
          papersAnalyzed: matchingPapers.length,
          questionsAnalyzed: questions.length,
          topicsIdentified: predictions.topicProbabilities.length,
          guaranteedTopics: predictions.summary.guaranteedTopics.length,
          riskyTopics: predictions.summary.riskyTopics.length
        }
      },
      message: `Predictions generated successfully for ${targetSubject} based on ${matchingPapers.length} papers!`
    });

  } catch (error) {
    console.error('Prediction error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate predictions',
        details: error.message
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subjectId') || searchParams.get('subjectName');
    const userId = searchParams.get('userId');

    if (!subjectId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required parameter: subjectId or subjectName'
        },
        { status: 400 }
      );
    }

    const predictions = await getDocuments(COLLECTIONS.PREDICTIONS, [
      orderBy('generatedAt', 'desc')
    ]);

    const matching = predictions.filter(p => (p.subjectId || p.subjectName || '').toLowerCase() === subjectId.toLowerCase());

    if (matching.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No predictions found. Generate predictions first.'
        },
        { status: 404 }
      );
    }

    const latestPrediction = matching[0];

    return NextResponse.json({
      success: true,
      data: {
        predictionId: latestPrediction.id,
        predictions: {
          topicProbabilities: latestPrediction.topicProbabilities,
          predictedQuestions: latestPrediction.predictedQuestions.slice(0, 15),
          summary: latestPrediction.summary
        },
        mockPaper: latestPrediction.mockPaper,
        stats: {
          papersAnalyzed: latestPrediction.totalPapersAnalyzed,
          generatedAt: latestPrediction.generatedAt
        }
      }
    });

  } catch (error) {
    console.error('Prediction retrieval error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve predictions',
        details: error.message
      },
      { status: 500 }
    );
  }
}
