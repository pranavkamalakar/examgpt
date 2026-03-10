'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Download, Trash2, Eye, Filter, Search, Plus } from 'lucide-react';
import { usePapers } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';

export default function PapersPage() {
  const { papers, loading, deletePaper } = usePapers();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [paperToDelete, setPaperToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Get unique subjects and years for filters
  const uniqueSubjects = [...new Set(papers.map((p) => p.subject))].filter(Boolean);
  const uniqueYears = [...new Set(papers.map((p) => p.year))].filter(Boolean).sort((a, b) => b - a);

  // Filter papers
  const filteredPapers = papers.filter((paper) => {
    const matchesSearch =
      !searchTerm ||
      paper.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paper.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paper.branch?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSubject = !filterSubject || paper.subject === filterSubject;
    const matchesYear = !filterYear || paper.year?.toString() === filterYear;

    return matchesSearch && matchesSubject && matchesYear;
  });

  const handleDeleteClick = (paper) => {
    setPaperToDelete(paper);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!paperToDelete) return;

    setDeleting(true);
    try {
      await deletePaper(paperToDelete.id);
      toast.success('Paper deleted successfully');
      setDeleteDialogOpen(false);
      setPaperToDelete(null);
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete paper');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = async (paper) => {
    try {
      const link = document.createElement('a');
      link.href = paper.fileUrl;
      link.download = paper.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download paper');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterSubject('');
    setFilterYear('');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Papers</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your uploaded question papers
          </p>
        </div>
        <Link href="/upload">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Upload Paper
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search papers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
              >
                <option value="">All Subjects</option>
                {uniqueSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
              >
                <option value="">All Years</option>
                {uniqueYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {(searchTerm || filterSubject || filterYear) && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Showing {filteredPapers.length} of {papers.length} papers
              </p>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Papers Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPapers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No papers found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {papers.length === 0
                ? "You haven't uploaded any papers yet"
                : 'Try adjusting your filters'}
            </p>
            {papers.length === 0 && (
              <Link href="/upload">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Your First Paper
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPapers.map((paper) => (
            <Card key={paper.id} className="hover:shadow-lg transition">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2">
                      {paper.subject || 'Untitled Paper'}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {paper.branch && `${paper.branch} • `}
                      {paper.year}
                      {paper.semester && ` • Sem ${paper.semester}`}
                    </CardDescription>
                  </div>
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {/* Paper Details */}
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">File:</span>
                      <span className="font-medium truncate ml-2 max-w-[180px]" title={paper.fileName}>
                        {paper.fileName}
                      </span>
                    </div>
                    {paper.examType && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Type:</span>
                        <span className="font-medium">{paper.examType}</span>
                      </div>
                    )}
                    {paper.month && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Month:</span>
                        <span className="font-medium">{paper.month}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Uploaded:</span>
                      <span className="font-medium">{formatDate(paper.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Status:</span>
                      <span className={`font-medium ${
                        paper.status === 'processed'
                          ? 'text-green-600'
                          : paper.status === 'processing'
                          ? 'text-yellow-600'
                          : 'text-gray-600'
                      }`}>
                        {paper.status === 'processed' && 'Processed'}
                        {paper.status === 'processing' && 'Processing...'}
                        {paper.status === 'uploaded' && 'Ready to Process'}
                        {!paper.status && 'Uploaded'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDownload(paper)}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                    <Link href={`/analysis?paperId=${paper.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="w-4 h-4 mr-1" />
                        Analyze
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick(paper)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Paper</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{paperToDelete?.fileName}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
