'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CollaboratePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <p className="text-slate-400">Redirecting to Dashboard...</p>
      </div>
    </div>
  );
}
