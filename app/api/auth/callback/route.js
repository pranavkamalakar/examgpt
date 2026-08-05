import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getDocument, createDocument, COLLECTIONS } from '@/lib/firestore';

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/dashboard';

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data?.user) {
      const user = data.user;

      // Check if user profile exists, if not create one
      const userProfile = await getDocument(COLLECTIONS.USERS, user.id);
      if (!userProfile) {
        await createDocument(COLLECTIONS.USERS, user.id, {
          email: user.email,
          displayName: user.user_metadata?.full_name || user.email.split('@')[0],
          photoURL: user.user_metadata?.avatar_url || '',
          university: '',
          college: '',
          branch: '',
          year: 'FE',
          semester: 1,
          settings: {
            darkMode: false,
            notifications: true,
            language: 'en'
          },
          stats: {
            papersUploaded: 0,
            questionsAnalyzed: 0,
            practiceSessionsCompleted: 0,
            totalPracticeTime: 0,
            currentStreak: 0
          }
        });
      }

      return NextResponse.redirect(`${origin}${next}`);
    } else {
      console.error('Exchange session error:', error);
    }
  }

  // Redirect to login page on error
  return NextResponse.redirect(`${origin}/login?error=Could not authenticate`);
}
