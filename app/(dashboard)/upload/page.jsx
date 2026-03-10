'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { usePapers } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { UNIVERSITIES } from '@/lib/constants';

export default function UploadPage() {
  const router = useRouter();
  const { uploadPaper, uploadProgress } = usePapers();

  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  // Form data
  const [formData, setFormData] = useState({
    university: '',
    branch: '',
    subject: '',
    year: new Date().getFullYear(),
    semester: '',
    examType: 'Regular',
    month: '',
  });

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
  };

  const handleFiles = (newFiles) => {
    const validFiles = newFiles.filter((file) => {
      const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        toast.error(`${file.name} is not a valid file type. Please upload PDF or images.`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Maximum size is 10MB.`);
        return false;
      }
      return true;
    });

    setFiles((prev) => [...prev, ...validFiles]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.university) {
      toast.error('Please select a university');
      return false;
    }
    if (!formData.subject) {
      toast.error('Please enter a subject name');
      return false;
    }
    if (!formData.year) {
      toast.error('Please enter a year');
      return false;
    }
    if (files.length === 0) {
      toast.error('Please select at least one file to upload');
      return false;
    }
    return true;
  };

  const handleUpload = async () => {
    if (!validateForm()) return;

    setUploading(true);
    const results = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        const metadata = {
          ...formData,
          uploadedAt: new Date().toISOString(),
        };

        const result = await uploadPaper(file, metadata);
        results.push({ file: file.name, success: true, id: result.id });
        setUploadedFiles((prev) => [...prev, file.name]);

        toast.success(`${file.name} uploaded successfully`);
      }

      // Reset form after successful upload
      setFiles([]);
      setFormData({
        university: '',
        branch: '',
        subject: '',
        year: new Date().getFullYear(),
        semester: '',
        examType: 'Regular',
        month: '',
      });

      toast.success('All files uploaded successfully!');

      // Redirect to papers page after a short delay
      setTimeout(() => {
        router.push('/papers');
      }, 1500);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload files. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Upload Question Paper</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Upload previous year question papers for AI-powered analysis and predictions
        </p>
      </div>

      <div className="grid gap-6">
        {/* Paper Details Form */}
        <Card>
          <CardHeader>
            <CardTitle>Paper Details</CardTitle>
            <CardDescription>
              Enter the details of the question paper you're uploading
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="university">University *</Label>
                <Select
                  id="university"
                  value={formData.university}
                  onChange={(e) => handleFormChange('university', e.target.value)}
                  className="mt-1"
                >
                  <option value="">Select University</option>
                  {UNIVERSITIES.map((uni) => (
                    <option key={uni.id} value={uni.id}>
                      {uni.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="branch">Branch/Department</Label>
                <Input
                  id="branch"
                  value={formData.branch}
                  onChange={(e) => handleFormChange('branch', e.target.value)}
                  placeholder="e.g., Computer Engineering"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => handleFormChange('subject', e.target.value)}
                  placeholder="e.g., Data Structures"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="year">Year *</Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleFormChange('year', parseInt(e.target.value))}
                  min="2000"
                  max={new Date().getFullYear()}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="semester">Semester</Label>
                <Select
                  id="semester"
                  value={formData.semester}
                  onChange={(e) => handleFormChange('semester', e.target.value)}
                  className="mt-1"
                >
                  <option value="">Select Semester</option>
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Semester 3</option>
                  <option value="4">Semester 4</option>
                  <option value="5">Semester 5</option>
                  <option value="6">Semester 6</option>
                  <option value="7">Semester 7</option>
                  <option value="8">Semester 8</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="examType">Exam Type</Label>
                <Select
                  id="examType"
                  value={formData.examType}
                  onChange={(e) => handleFormChange('examType', e.target.value)}
                  className="mt-1"
                >
                  <option value="Regular">Regular</option>
                  <option value="Backlog">Backlog</option>
                  <option value="ATKT">ATKT</option>
                  <option value="Mid-term">Mid-term</option>
                  <option value="Final">Final</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="month">Month</Label>
                <Select
                  id="month"
                  value={formData.month}
                  onChange={(e) => handleFormChange('month', e.target.value)}
                  className="mt-1"
                >
                  <option value="">Select Month</option>
                  <option value="January">January</option>
                  <option value="February">February</option>
                  <option value="March">March</option>
                  <option value="April">April</option>
                  <option value="May">May</option>
                  <option value="June">June</option>
                  <option value="July">July</option>
                  <option value="August">August</option>
                  <option value="September">September</option>
                  <option value="October">October</option>
                  <option value="November">November</option>
                  <option value="December">December</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* File Upload Area */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Files</CardTitle>
            <CardDescription>
              Drag and drop your files here, or click to browse (PDF, PNG, JPG - Max 10MB per file)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
                dragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-300 dark:border-gray-700'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="fileInput"
                multiple
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileInput}
                className="hidden"
              />

              <div className="flex flex-col items-center">
                <Upload className="w-12 h-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium mb-2">
                  {dragActive ? 'Drop files here' : 'Drag and drop files here'}
                </p>
                <p className="text-sm text-gray-500 mb-4">or</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('fileInput').click()}
                >
                  Browse Files
                </Button>
              </div>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-6 space-y-2">
                <h3 className="font-medium mb-3">Selected Files ({files.length})</h3>
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <FileText className="w-5 h-5 text-primary" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      {uploadedFiles.includes(file.name) && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    {!uploading && (
                      <button
                        onClick={() => removeFile(index)}
                        className="ml-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Upload Progress */}
            {uploading && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Uploading...</span>
                  <span className="text-sm text-gray-500">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
                disabled={uploading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                disabled={uploading || files.length === 0}
              >
                {uploading ? 'Uploading...' : `Upload ${files.length} File${files.length !== 1 ? 's' : ''}`}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Tips for better results
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• Upload clear, high-quality scans or PDFs</li>
                  <li>• Ensure text is readable and not blurry</li>
                  <li>• Include all pages of the question paper</li>
                  <li>• Multiple papers from the same subject improve prediction accuracy</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
