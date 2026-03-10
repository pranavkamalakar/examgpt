import { NextResponse } from 'next/server';
import { getDocuments, COLLECTIONS } from '@/lib/firestore';
import { calculateComprehensiveAnalytics } from '@/lib/analytics-engine';
import { where } from 'firebase/firestore';

export async function POST(request) {
  try {
    const body = await request.json();
    const { subjectId, userId, paperId } = body;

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

    // Fetch questions for the subject
    let questions;
    if (paperId) {
      // Analyze specific paper
      questions = await getDocuments(COLLECTIONS.QUESTIONS, [
        where('paperId', '==', paperId)
      ]);
    } else {
      // Analyze all questions for the subject
      questions = await getDocuments(COLLECTIONS.QUESTIONS, [
        where('subjectId', '==', subjectId)
      ]);
    }

    if (questions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No questions found for analysis'
        },
        { status: 404 }
      );
    }

    // Fetch papers for the subject
    const papers = await getDocuments(COLLECTIONS.PAPERS, [
      where('subjectId', '==', subjectId),
      where('processed', '==', true)
    ]);

    // Calculate comprehensive analytics
    const analytics = calculateComprehensiveAnalytics(questions, papers);

    return NextResponse.json({
      success: true,
      data: {
        analytics,
        summary: {
          totalQuestions: questions.length,
          totalPapers: papers.length,
          dateRange: analytics.overview.yearsSpan,
          topicsIdentified: analytics.overview.uniqueTopics
        }
      },
      message: 'Analysis completed successfully'
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to analyze questions',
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
    const paperId = searchParams.get('paperId');

    if (!subjectId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required parameter: subjectId'
        },
        { status: 400 }
      );
    }

    // Fetch questions
    let questions;
    if (paperId) {
      questions = await getDocuments(COLLECTIONS.QUESTIONS, [
        where('paperId', '==', paperId)
      ]);
    } else {
      questions = await getDocuments(COLLECTIONS.QUESTIONS, [
        where('subjectId', '==', subjectId)
      ]);
    }

    if (questions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No questions found for analysis'
        },
        { status: 404 }
      );
    }

    // Fetch papers
    const papers = await getDocuments(COLLECTIONS.PAPERS, [
      where('subjectId', '==', subjectId),
      where('processed', '==', true)
    ]);

    // Calculate analytics
    const analytics = calculateComprehensiveAnalytics(questions, papers);

    return NextResponse.json({
      success: true,
      data: {
        analytics,
        summary: {
          totalQuestions: questions.length,
          totalPapers: papers.length,
          dateRange: analytics.overview.yearsSpan,
          topicsIdentified: analytics.overview.uniqueTopics
        }
      }
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to analyze questions',
        details: error.message
      },
      { status: 500 }
    );
  }
}
