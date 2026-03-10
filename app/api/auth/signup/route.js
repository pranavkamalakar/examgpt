import { NextResponse } from 'next/server';
import { signUp } from '@/lib/auth';
import { userSchema, validate } from '@/lib/validations';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      email,
      password,
      displayName,
      university,
      college,
      branch,
      year,
      semester
    } = body;

    // Validate required fields
    if (!email || !password || !displayName) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email, password, and display name are required'
        },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          error: 'Password must be at least 6 characters long'
        },
        { status: 400 }
      );
    }

    // Validate user data
    const validation = validate(userSchema, {
      email,
      displayName,
      university,
      college,
      branch,
      year,
      semester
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

    // Create user account
    const result = await signUp(email, password, {
      displayName,
      university,
      college: college || '',
      branch,
      year,
      semester
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        user: result.user
      },
      message: 'Account created successfully! Please login to continue.'
    });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create account',
        details: error.message
      },
      { status: 500 }
    );
  }
}
