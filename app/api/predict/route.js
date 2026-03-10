import { NextResponse } from 'next/server';
import { getDocuments, createDocument, COLLECTIONS } from '@/lib/firestore';
import { generatePredictions, generateMockPaper } from '@/lib/prediction-engine';
import { where, orderBy } from 'firebase/firestore';

export async function POST(request) {
  try {
    const body = await request.json();
    const { subjectId, userId, currentYear, targetMarks = 70, generateMock = false } = body;

    // Validate required fields
    if (!subjectId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: subjectId'
        },
        { status: 400 }
      );
    }

    // Fetch all questions for the subject
    const questions = await getDocuments(COLLECTIONS.QUESTIONS, [
      where('subjectId', '==', subjectId)
    ]);

    if (questions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No questions found for prediction. Please upload and process papers first.'
        },
        { status: 404 }
      );
    }

    // Fetch papers to get years
    const papers = await getDocuments(COLLECTIONS.PAPERS, [
      where('subjectId', '==', subjectId),
      where('processed', '==', true),
      orderBy('year', 'desc')
    ]);

    // Add paper info to questions
    const enrichedQuestions = questions.map(q => {
      const paper = papers.find(p => p.id === q.paperId);
      return {
        ...q,
        year: paper?.year || new Date().getFullYear(),
        subjectId
      };
    });

    // Generate predictions
    const year = currentYear || new Date().getFullYear();
    const predictions = generatePredictions(enrichedQuestions, year);

    // Generate mock paper if requested
    let mockPaper = null;
    if (generateMock) {
      mockPaper = generateMockPaper(predictions, targetMarks);
    }

    // Save predictions to Firestore
    const predictionId = `prediction_${subjectId}_${userId || 'global'}_${Date.now()}`;
    await createDocument(COLLECTIONS.PREDICTIONS, predictionId, {
      subjectId,
      userId: userId || null,
      year,
      topicProbabilities: predictions.topicProbabilities,
      predictedQuestions: predictions.predictedQuestions,
      summary: predictions.summary,
      totalPapersAnalyzed: predictions.totalPapersAnalyzed,
      generatedAt: predictions.generatedAt,
      mockPaper: mockPaper || null
    });

    return NextResponse.json({
      success: true,
      data: {
        predictionId,
        predictions: {
          topicProbabilities: predictions.topicProbabilities,
          predictedQuestions: predictions.predictedQuestions.slice(0, 15), // Top 15 predictions
          summary: predictions.summary
        },
        mockPaper,
        stats: {
          papersAnalyzed: predictions.totalPapersAnalyzed,
          questionsAnalyzed: questions.length,
          topicsIdentified: predictions.topicProbabilities.length,
          guaranteedTopics: predictions.summary.guaranteedTopics.length,
          riskyTopics: predictions.summary.riskyTopics.length
        }
      },
      message: 'Predictions generated successfully'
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
    const subjectId = searchParams.get('subjectId');
    const userId = searchParams.get('userId');

    if (!subjectId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required parameter: subjectId'
        },
        { status: 400 }
      );
    }

    // Fetch latest prediction for this subject
    const constraints = [
      where('subjectId', '==', subjectId),
      orderBy('generatedAt', 'desc')
    ];

    if (userId) {
      constraints.splice(1, 0, where('userId', '==', userId));
    }

    const predictions = await getDocuments(COLLECTIONS.PREDICTIONS, constraints);

    if (predictions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No predictions found. Generate predictions first.'
        },
        { status: 404 }
      );
    }

    const latestPrediction = predictions[0];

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
