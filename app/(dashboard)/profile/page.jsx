'use client';

import { User, Mail, GraduationCap, Building2, Calendar } from 'lucide-react';
import { useAuth, useUser } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProfilePage() {
  const { user } = useAuth();
  const { userData, loading } = useUser();

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Profile</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="grid gap-6">
        {/* Profile Info */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <div className="flex gap-2 mt-1">
                    <User className="w-5 h-5 text-gray-400 mt-2" />
                    <Input
                      id="name"
                      defaultValue={user?.displayName || 'Not set'}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="flex gap-2 mt-1">
                    <Mail className="w-5 h-5 text-gray-400 mt-2" />
                    <Input
                      id="email"
                      type="email"
                      defaultValue={user?.email}
                      disabled
                      className="flex-1"
                    />
                  </div>
                </div>

                <Button>Save Changes</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Academic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Academic Information</CardTitle>
            <CardDescription>Your educational details</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="university">University</Label>
                  <div className="flex gap-2 mt-1">
                    <Building2 className="w-5 h-5 text-gray-400 mt-2" />
                    <Input
                      id="university"
                      defaultValue={userData?.university || 'Not set'}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="branch">Branch/Department</Label>
                  <div className="flex gap-2 mt-1">
                    <GraduationCap className="w-5 h-5 text-gray-400 mt-2" />
                    <Input
                      id="branch"
                      defaultValue={userData?.branch || 'Not set'}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="year">Current Year</Label>
                    <Input
                      id="year"
                      type="number"
                      defaultValue={userData?.year || ''}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="semester">Current Semester</Label>
                    <Input
                      id="semester"
                      type="number"
                      defaultValue={userData?.semester || ''}
                      className="mt-1"
                    />
                  </div>
                </div>

                <Button>Update Academic Info</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Account Statistics</CardTitle>
            <CardDescription>Your activity summary</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Papers Uploaded
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Practice Sessions
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Days Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
