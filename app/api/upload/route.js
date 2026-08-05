import { NextResponse } from 'next/server';
import { uploadPaper } from '@/lib/storage';
import { createDocument, COLLECTIONS } from '@/lib/firestore';
import { paperUploadSchema, validate } from '@/lib/validations';
import { parsePDFWithLlama } from '@/lib/llamaparse';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const userId = formData.get('userId');
    const subjectId = formData.get('subjectId');
    const subjectName = formData.get('subjectName');
    const university = formData.get('university');
    const year = parseInt(formData.get('year'));
    const month = formData.get('month');
    const examType = formData.get('examType');

    // Validate required fields
    if (!file || !userId || !subjectId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: file, userId, or subjectId'
        },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid file type. Only PDF and image files are allowed.'
        },
        { status: 400 }
      );
    }

    // Validate file size (max 25MB)
    const maxSize = 25 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: 'File size exceeds 25MB limit.'
        },
        { status: 400 }
      );
    }

    // Validate paper metadata
    const validation = validate(paperUploadSchema, {
      subjectId,
      subjectName,
      university,
      year,
      month,
      examType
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

    // Upload file to Storage
    const uploadResult = await uploadPaper(file, userId, subjectId);

    if (!uploadResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: uploadResult.error
        },
        { status: 500 }
      );
    }

    // Call LlamaParse to extract high-fidelity text/markdown if it's a PDF
    let parsedContent = '';
    let paperStatus = 'uploaded';

    if (file.type === 'application/pdf') {
      try {
        const fileBuffer = Buffer.from(await file.arrayBuffer());
        const parseResult = await parsePDFWithLlama(fileBuffer, file.name);
        if (parseResult.success) {
          parsedContent = parseResult.markdown;
          paperStatus = 'parsed';
        } else {
          console.warn('[Upload API] LlamaParse failed, falling back to basic upload:', parseResult.error);
        }
      } catch (err) {
        console.error('[Upload API] Error parsing PDF with LlamaParse:', err);
      }
    }

    // Create paper document in database
    const paperId = `paper_${userId}_${subjectId}_${Date.now()}`;
    await createDocument(COLLECTIONS.PAPERS, paperId, {
      uploadedBy: userId,
      subjectId,
      subjectName,
      university,
      year,
      month,
      examType,
      fileUrl: uploadResult.url,
      filePath: uploadResult.path,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      status: paperStatus,
      processed: false,
      parsedContent: parsedContent || null,
      questionsExtracted: 0
    });

    return NextResponse.json({
      success: true,
      data: {
        paperId,
        fileUrl: uploadResult.url,
        filePath: uploadResult.path
      },
      message: 'File uploaded successfully'
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to upload file',
        details: error.message
      },
      { status: 500 }
    );
  }
}
