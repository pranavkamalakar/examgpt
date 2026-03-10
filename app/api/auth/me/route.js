import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUserProfile } from '@/lib/firestore';

export async function GET(request) {
  try {
    // Get current authenticated user from Firebase Auth
    const currentUser = getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not authenticated',
          authenticated: false
        },
        { status: 401 }
      );
    }

    // Fetch user profile from Firestore
    const userProfile = await getUserProfile(currentUser.uid);

    if (!userProfile) {
      return NextResponse.json(
        {
          success: false,
          error: 'User profile not found',
          authenticated: true
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      data: {
        user: {
          id: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          emailVerified: currentUser.emailVerified,
          ...userProfile
        }
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get current user',
        details: error.message,
        authenticated: false
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const currentUser = getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not authenticated'
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      displayName,
      university,
      college,
      branch,
      year,
      semester,
      settings
    } = body;

    // Import updateUserProfile here to avoid circular dependency
    const { updateUserProfile } = await import('@/lib/firestore');

    // Update user profile in Firestore
    const updateData = {};
    if (displayName !== undefined) updateData.displayName = displayName;
    if (university !== undefined) updateData.university = university;
    if (college !== undefined) updateData.college = college;
    if (branch !== undefined) updateData.branch = branch;
    if (year !== undefined) updateData.year = year;
    if (semester !== undefined) updateData.semester = semester;
    if (settings !== undefined) updateData.settings = settings;

    await updateUserProfile(currentUser.uid, updateData);

    // Fetch updated profile
    const updatedProfile = await getUserProfile(currentUser.uid);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          ...updatedProfile
        }
      },
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update profile',
        details: error.message
      },
      { status: 500 }
    );
  }
}
