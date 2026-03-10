import { NextResponse } from 'next/server';
import { signIn, signInWithGoogle } from '@/lib/auth';
import { getUserProfile } from '@/lib/firestore';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, provider } = body;

    // Handle Google Sign-In
    if (provider === 'google') {
      const result = await signInWithGoogle();

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error
          },
          { status: 401 }
        );
      }

      // Fetch user profile from Firestore
      const userProfile = await getUserProfile(result.user.id);

      return NextResponse.json({
        success: true,
        data: {
          user: {
            ...result.user,
            ...userProfile
          },
          isNewUser: result.isNewUser
        },
        message: result.isNewUser ? 'Account created successfully' : 'Login successful'
      });
    }

    // Handle Email/Password Sign-In
    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email and password are required'
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email format'
        },
        { status: 400 }
      );
    }

    // Sign in with email and password
    const result = await signIn(email, password);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error
        },
        { status: 401 }
      );
    }

    // Fetch user profile from Firestore
    const userProfile = await getUserProfile(result.user.id);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          ...result.user,
          ...userProfile
        }
      },
      message: 'Login successful'
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Login failed',
        details: error.message
      },
      { status: 500 }
    );
  }
}
