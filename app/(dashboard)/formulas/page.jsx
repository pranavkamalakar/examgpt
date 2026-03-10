'use client';

import { useState } from 'react';
import { BookOpen, Search, Star, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const mockFormulas = [
  {
    id: 1,
    title: 'Quadratic Formula',
    formula: 'x = (-b ± √(b² - 4ac)) / 2a',
    subject: 'Mathematics',
    topic: 'Algebra',
    description: 'Solves quadratic equations of the form ax² + bx + c = 0',
  },
  {
    id: 2,
    title: 'Pythagorean Theorem',
    formula: 'a² + b² = c²',
    subject: 'Mathematics',
    topic: 'Geometry',
    description: 'Relates the sides of a right triangle',
  },
  {
    id: 3,
    title: 'Area of Circle',
    formula: 'A = πr²',
    subject: 'Mathematics',
    topic: 'Geometry',
    description: 'Calculates the area of a circle given its radius',
  },
];

export default function FormulasPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');

  const filteredFormulas = mockFormulas.filter((formula) => {
    const matchesSearch = formula.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      formula.formula.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === 'all' || formula.subject === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  const copyFormula = (formula) => {
    navigator.clipboard.writeText(formula.formula);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Formula Sheet</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Quick reference for important formulas and equations
        </p>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search formulas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="mb-6">
        <TabsList>
          <TabsTrigger value="all" onClick={() => setSelectedSubject('all')}>
            All Subjects
          </TabsTrigger>
          <TabsTrigger value="math" onClick={() => setSelectedSubject('Mathematics')}>
            Mathematics
          </TabsTrigger>
          <TabsTrigger value="physics" onClick={() => setSelectedSubject('Physics')}>
            Physics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            {filteredFormulas.map((formula) => (
              <Card key={formula.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{formula.title}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        {formula.subject} • {formula.topic}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyFormula(formula)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-3">
                    <code className="text-lg font-mono">{formula.formula}</code>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formula.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="math" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            {filteredFormulas
              .filter((f) => f.subject === 'Mathematics')
              .map((formula) => (
                <Card key={formula.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{formula.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-3">
                      <code className="text-lg font-mono">{formula.formula}</code>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {formula.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="physics" className="mt-6">
          <Card>
            <CardContent className="py-12 text-center">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                No physics formulas available yet
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
