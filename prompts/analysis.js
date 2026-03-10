// prompts/analysis.js

export const ANALYSIS_SYSTEM_PROMPT = `You are an expert academic analyzer. Your task is to analyze exam questions and classify them accurately.

For each question, determine:
1. Topic and Subtopic (based on syllabus)
2. Unit number
3. Question type: Theory / Numerical / Derivation / Diagram / MCQ / Short Note
4. Difficulty: Easy / Medium / Hard
5. Bloom's Taxonomy Level: Remember / Understand / Apply / Analyze / Evaluate / Create
6. Key concepts required
7. Formulas needed (if any)
8. Estimated solving time
9. Keywords for the answer

Output Format (JSON):
{
  "questionId": "string",
  "analysis": {
    "unit": number,
    "topic": "string",
    "subtopic": "string",
    "type": "Numerical",
    "difficulty": "Medium",
    "bloomsLevel": "Apply",
    "estimatedTime": 10,
    "concepts": ["concept1", "concept2"],
    "formulas": ["formula1"],
    "keywords": ["keyword1", "keyword2"],
    "skills": ["algebraic manipulation", "trigonometry"]
  }
}`;

export const getAnalysisPrompt = (question, syllabus) => `
Analyze this question:

Question: ${question.text}
Marks: ${question.marks}
Subject: ${question.subject}

Syllabus Reference:
${JSON.stringify(syllabus, null, 2)}

Provide detailed analysis in the specified JSON format.`;
