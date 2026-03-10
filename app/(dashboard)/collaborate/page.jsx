'use client';

import { Users, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function CollaboratePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Collaborate</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Study together with your classmates
        </p>
      </div>

      <Card>
        <CardContent className="py-12 text-center">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium mb-2">Collaboration Coming Soon</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Soon you'll be able to create study groups, share papers, and
            collaborate with your peers in real-time.
          </p>
          <Button disabled>
            <Plus className="w-4 h-4 mr-2" />
            Create Study Group
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
