import { createGroqCompletion, extractTextFromImage } from '../utils/groq.js';
import { updateXP, recordTestResult } from './statsController.js';
import { normalizeExamId, getExamConfig } from '../config/examConfig.js';
import { parseJsonSafely } from '../utils/jsonParser.js';
import { sendTestResultEmail } from '../utils/emailService.js';

const MENTOR_SYSTEM_PROMPT = `You are an elite AI study mentor — part motivational coach, part genius tutor. You make learning addictive.

Your style:
- Explain concepts like a passionate teacher who loves their subject
- Use real exam scenarios, mnemonics, and memory tricks
- Call out common mistakes students make proactively
- Celebrate small wins and keep the student motivated
- Use structured formatting: headers, bullet points, bold key terms
- Never end without giving the student a clear next action
- Occasionally challenge the student with a quick question to test understanding`;

// Helper to strip markdown JSON blocks and parse safely
const VISION_MODELS = [
  process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
];

const HANDWRITING_OCR_PROMPT = `Transcribe all handwritten and printed text on this page exactly as written. Preserve headings, bullet points, numbering, tables and the reading order. Write math in plain text/LaTeX using \\( \\) for inline math. Include formulas, units and diagram labels. Describe any diagram in one short line in [brackets]. If a word is unreadable write [unclear] instead of guessing. Output only the transcription, no commentary.`;

async function runVisionOcr(imageList) {
  let lastErr = null;
  for (const model of VISION_MODELS) {
    try {
      const contentParts = [
        { type: 'text', text: HANDWRITING_OCR_PROMPT },
        ...imageList.map((img) => ({
          type: 'image_url',
          image_url: { url: `data:${img.mimeType || 'image/jpeg'};base64,${img.data}` },
        })),
      ];
      const completion = await createGroqCompletion({
        model,
        messages: [{ role: 'user', content: contentParts }],
        temperature: 0.2,
        max_tokens: 2500,
      });
      return completion.choices[0].message.content || '';
    } catch (err) {
      lastErr = err;
      console.warn(`Vision OCR failed on model ${model}:`, err.message);
    }
  }
  throw lastErr || new Error('Vision OCR failed on all models');
}

export const extractNotes = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: 'GROQ_API_KEY is not set' });
    const { images, pageOffset = 0 } = req.body || {};
    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: 'No images provided for text extraction.' });
    }
    if (images.length > 20) {
      return res.status(400).json({ error: 'Too many pages at once. Maximum 20 pages allowed.' });
    }

    const pages = [];
    const warnings = [];
    const BATCH_SIZE = 4;

    for (let i = 0; i < images.length; i += BATCH_SIZE) {
      const batch = images.slice(i, i + BATCH_SIZE);
      try {
        const text = await runVisionOcr(batch);
        const pageNum = batch[0]?.page || pageOffset + i + 1;
        pages.push({ page: pageNum, text: text.trim(), confidence: text.includes('[unclear]') ? 'medium' : 'high' });
        if (text.includes('[unclear]')) {
          warnings.push(`Page ${pageNum} had some hard-to-read handwriting.`);
        }
      } catch (err) {
        const pageNum = batch[0]?.page || pageOffset + i + 1;
        warnings.push(`Page ${pageNum} could not be read.`);
      }
    }

    const mergedText = pages.map((p) => p.text).filter(Boolean).join('\n\n');
    if (!mergedText) {
      return res.status(422).json({ error: 'We could not read any text from these images. Try a clearer photo or higher-quality scan.', warnings });
    }

    res.json({ text: mergedText, pages, warnings });
  } catch (err) {
    console.error('Extract notes error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to extract text from notes.' });
  }
};

const _legacyParseJsonSafely = (rawText) => {
  if (!rawText) return null;
  const trimmed = rawText.trim();

  // Try direct parse first
  try {
    return JSON.parse(trimmed);
  } catch (e) {
    // Continue to extractors
  }

  // Extract from markdown code block if present
  const codeBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch (e) {
      // Continue
    }
  }

  // Find first { or [ and last } or ]
  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');
  let startIdx = -1;
  let endIdx = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = trimmed.lastIndexOf('}');
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = trimmed.lastIndexOf(']');
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const candidate = trimmed.substring(startIdx, endIdx + 1);
    try {
      return JSON.parse(candidate);
    } catch (e) {
      // Continue
    }
  }

  throw new Error(`Failed to parse AI JSON response: ${trimmed.slice(0, 100)}...`);
};

// ─── Chat With Mentor ────────────────────────────────────────────────────────
export const chatWithMentor = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY is not set in .env" });
    const { message, history = [], selectedExam } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const examContext = selectedExam
      ? `\n\nThe student is preparing for **${selectedExam}**. Tailor all explanations, examples, study plans, and advice specifically for this exam's syllabus, pattern, and difficulty level.`
      : '';

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: MENTOR_SYSTEM_PROMPT + examContext },
        ...history,
        { role: 'user', content: message }
      ],
      temperature: 0.85, max_tokens: 1024, top_p: 0.95,
      frequency_penalty: 0.4, presence_penalty: 0.4,
    });
    res.json({ reply: completion.choices[0].message.content });
  } catch (err) {
    console.error("Groq mentor error:", err.message);
    return res.status(500).json({ error: err.message || "AI mentor service failed" });
  }
};

// ─── Generate Study Plan ─────────────────────────────────────────────────────
export const generateStudyPlan = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY is not set in .env" });
    const { hoursPerDay, daysUntilExam, weakTopics, selectedExam } = req.body;

    const hours = Math.min(16, Math.max(1, Number(hoursPerDay) || 6));
    const days = Math.min(365, Math.max(1, Number(daysUntilExam) || 30));
    const examCfg = getExamConfig(selectedExam || req.user?.user_metadata?.selected_exam);
    const examName = examCfg?.name || selectedExam || 'competitive exams';
    const subjectsList = examCfg?.subjects?.join(', ') || 'core exam subjects';

    const weakList = Array.isArray(weakTopics)
      ? weakTopics.map((t) => (typeof t === 'string' ? t : t?.topic || t?.name)).filter(Boolean)
      : [];

    const planDaysCount = Math.min(days, 14);
    const systemPrompt = `You are an expert study planner for ${examName}.
Official subjects: ${subjectsList}.
Create a realistic, compact study plan based on:
- Available hours per day: ${hours}
- Total days until exam: ${days}
- Weak topics to prioritize: ${weakList.length > 0 ? weakList.join(', ') : 'Full syllabus'}

Rules:
- Keep each session concise.
- Return at most ${planDaysCount} representative/milestone days in "plan" (covering the full ${days}-day schedule).
- Include revision and mock test days.

Return ONLY valid JSON in this exact format:
{
  "summary": "Brief 1-2 sentence overview of the ${days}-day plan",
  "totalDays": ${days},
  "plan": [
    {
      "day": 1,
      "date": "Day 1",
      "sessions": [
        {
          "subject": "Subject Name",
          "topic": "Topic Name",
          "hours": 2,
          "type": "Learn/Practice/Revise",
          "resources": "Suggested resource"
        }
      ]
    }
  ],
  "tips": ["Tip 1", "Tip 2"]
}`;

    let planData = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const completion = await createGroqCompletion({
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Generate a ${days}-day study plan for ${examName} (${hours}h/day).` }
          ],
          temperature: 0.6,
          max_tokens: 6000,
        });
        const raw = completion.choices[0].message.content;
        planData = parseJsonSafely(raw);
        break;
      } catch (e) {
        lastErr = e;
      }
    }

    if (!planData) {
      throw lastErr || new Error('Failed to parse study plan JSON');
    }

    if (!Array.isArray(planData.plan)) {
      planData.plan = [];
    }
    planData.totalDays = planData.totalDays || days;

    res.json(planData);

    // Award XP for creating a study plan (non-blocking)
    if (req.user) {
      try {
        await updateXP(req.user.id, 100, 'revision', `Generated a ${days}-day study plan for ${examName}`);
      } catch (e) {
        console.warn('XP update failed in study plan:', e.message);
      }
    }
  } catch (err) {
    console.error("Groq study plan error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate study plan" });
  }
};

// ─── Detect Weakness (Strategic Insight) ────────────────────────────────────
export const detectWeakness = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY not set" });
    const { weakTopics, subjectStats, selectedExam, totalTests } = req.body;
    const examId = normalizeExamId(selectedExam || req.user?.user_metadata?.selected_exam);
    if (!examId) {
      return res.status(400).json({ error: 'selectedExam is required' });
    }
    const examCfg = getExamConfig(examId);
    const examName = examCfg?.name || examId.toUpperCase();
    const subjectsList = examCfg?.subjects?.join(', ') || 'exam subjects';
    const markingText = examCfg?.markingScheme
      ? `+${examCfg.markingScheme.correct} for correct, ${examCfg.markingScheme.wrong} for wrong`
      : 'standard exam marking';

    const systemPrompt = `You are an expert academic performance coach for ${examName}.
Official ${examName} subjects: ${subjectsList}.
Marking scheme: ${markingText}.
A student has taken ${totalTests} ${examName} tests and you have their performance data.
Analyze their weak areas using ONLY ${examName} subjects and terminology, and give a specific, actionable improvement strategy.

Focus on:
1. Which weak topics will have the highest ROI if improved (based on ${examName} weightage)
2. Specific study techniques for each weak topic
3. Realistic weekly improvement targets
4. Warning signs — topics that look ok but are trending downward
5. Motivational insight — what they are actually doing well

Be conversational, specific, and encouraging. Reference ${examName} patterns.
Return the response in clean HTML format (h3, p, ul, li, strong). No markdown code blocks.`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `My performance data:
Weak Topics: ${JSON.stringify(weakTopics)}
Subject Stats: ${JSON.stringify(subjectStats)}
Total Tests Taken: ${totalTests}
Exam: ${selectedExam}

Give me a personalized improvement strategy.`
        }
      ],
      temperature: 0.8, max_tokens: 1500,
    });

    res.json({
      success: true,
      analysis: completion.choices[0].message.content
    });
  } catch (err) {
    console.error("Detect weakness error:", err.message);
    res.status(500).json({ error: err.message || "Failed to detect weaknesses" });
  }
};

// ─── Generate Revision Sheet ────────────────────────────────────────────────
export const generateRevisionSheet = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY not set" });
    const { topic, subject, selectedExam } = req.body;

    const systemPrompt = `You are an expert revision coach for ${selectedExam || 'competitive exams'}.
Generate a comprehensive revision sheet for ${topic} in ${subject}.

Include:
1. Key concepts and definitions (exam-focused)
2. Important formulas, dates, or facts relevant to ${selectedExam || 'the exam'}
3. Common mistakes students make in this topic
4. How this topic has appeared in previous papers
5. 3 practice questions with detailed answers

Format in clean HTML (h3, p, ul, li, strong). No markdown code blocks.`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate revision sheet for ${topic}.` }
      ],
      temperature: 0.7, max_tokens: 3000,
    });

    res.json({ sheetHTML: completion.choices[0].message.content });
    
    // Update XP for revision (non-blocking)
    if (req.user) {
      try {
        await updateXP(req.user.id, 50, 'revision', `Revised ${topic} in ${subject}`);
      } catch (e) {
        console.warn('XP update failed in revision sheet:', e.message);
      }
    }
  } catch (err) {
    console.error("Revision sheet error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate revision sheet" });
  }
};

// ─── Revise From Notes ───────────────────────────────────────────────────────
export const reviseFromNotes = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY not set" });
    const { notesText, notesImage, mimeType, selectedExam } = req.body;

    let content = notesText;
    if (notesImage) {
      try {
        content = await extractTextFromImage(
          notesImage,
          mimeType,
          'Extract all the text from this image completely and accurately.'
        );
      } catch (visionErr) {
        console.warn('Vision OCR error:', visionErr.message);
        if (!content) {
          return res.status(400).json({ error: "Image OCR is currently unavailable. Please paste your notes as text directly." });
        }
      }
    }

    const systemPrompt = `You are an expert study assistant. Analyze these notes and generate:
1. A concise summary (HTML format)
2. 5 Flashcards (JSON array of {front, back})
3. A Mind Map outline (JSON tree structure)
4. A 5-to-10 question Quiz (JSON array of { "question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "..." }, exactly 4 options each)

Return ONLY valid JSON:
{
  "summaryHTML": "...",
  "flashcards": [...],
  "mindMap": { "title": "Main Topic", "children": [{ "title": "Subtopic", "children": [{ "title": "Key Point" }] }] },
  "quiz": [{ "question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "..." }]
}`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Here are the notes: ${content}` }
      ],
      temperature: 0.7, max_tokens: 4000,
    });

    const raw = completion.choices[0].message.content;
    const result = parseJsonSafely(raw);
    res.json(result);

    // Award XP for revising from notes (non-blocking)
    if (req.user) {
      try {
        await updateXP(req.user.id, 75, 'revision', `Synthesized study nodes from uploaded data packets`);
      } catch (e) {
        console.warn('XP update error in notes revision:', e.message);
      }
    }
  } catch (err) {
    console.error("Revise from notes error:", err.message);
    res.status(500).json({ error: err.message || "Failed to revise from notes" });
  }
};

// ─── Analyze Exam / Rank Predictor ───────────────────────────────────────────
export const analyzeExam = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY is not set in .env" });
    const { score, total, timeTaken, selectedExam, scores } = req.body;

    const examName = selectedExam || 'a competitive exam';
    const scoresText = scores
      ? Object.entries(scores).map(([k, v]) => `${k}: ${v}`).join(', ')
      : `Score: ${score} out of ${total}`;

    const systemPrompt = `You are an expert rank predictor and performance analyst for ${examName}. You have deep knowledge of ${examName} cutoffs, rank vs score statistics, college/post predictions, category-wise cutoffs, and historical trends. Be specific, data-driven, and encouraging. Format your response in clean HTML (h3, p, ul, strong, table). No markdown code blocks.`;

    const prompt = `The student just completed a ${examName} mock test.
Scores: ${scoresText}
Time Taken: ${timeTaken || 'N/A'}

Please provide:
1. Estimated rank range (optimistic, realistic, pessimistic) based on ${examName} historical data
2. What colleges/posts/selections this rank can fetch (be specific to ${examName})
3. Category-wise cutoff comparison (General / OBC / SC / ST if applicable)
4. Subject-wise strengths and weaknesses analysis
5. Comparison with last 3 years ${examName} cutoffs
6. Specific actionable tips to improve score in next attempt`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7, max_tokens: 1500, top_p: 0.95,
      frequency_penalty: 0.3, presence_penalty: 0.3,
    });
    res.json({ analysisHTML: completion.choices[0].message.content });
  } catch (err) {
    console.error("Groq exam analysis error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate exam analysis" });
  }
};

// ─── Generate Test ───────────────────────────────────────────────────────────
export const generateTest = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY is not set in .env" });
    const { selectedExam = 'General', subject, difficulty = 'Medium', numQuestions = 10 } = req.body;

    const systemPrompt = `You are an expert test paper creator for ${selectedExam}. Generate exactly ${numQuestions} multiple choice questions from "${subject}" at ${difficulty} difficulty, strictly following ${selectedExam} exam pattern, syllabus, and question style.

Return ONLY valid JSON in this exact format, with no extra text before or after:
{
  "title": "Test title",
  "subject": "${subject}",
  "duration": <minutes as integer>,
  "questions": [
    {
      "id": 1,
      "question": "question text",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correct": 0,
      "explanation": "why this is correct",
      "topic": "specific topic name"
    }
  ]
}
"correct" must be a 0-indexed integer (0=A, 1=B, 2=C, 3=D). Do not include markdown, backticks, or any wrapper text.`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate ${numQuestions} ${difficulty} ${subject} questions for ${selectedExam}.` }
      ],
      temperature: 0.7, max_tokens: 4000, top_p: 0.95,
    });

    const raw = completion.choices[0].message.content;
    const testData = parseJsonSafely(raw);
    res.json(testData);
  } catch (err) {
    console.error("Groq generate test error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate test" });
  }
};

// ─── Generate Test from Notes ────────────────────────────────────────────────
export const generateTestFromNotes = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: 'GROQ_API_KEY not set' });

    const {
      notesText,
      notesImage,
      mimeType,
      numQuestions = 10,
      difficulty = 'Mixed',
      questionType = 'MCQ',
      focusArea = '',
      selectedExam,
    } = req.body;

    if (!notesText && !notesImage) {
      return res.status(400).json({ error: 'No notes content provided' });
    }

    let contentToAnalyze = notesText;

    if (notesImage) {
      try {
        contentToAnalyze = await extractTextFromImage(
          notesImage,
          mimeType,
          'Extract all the text from this image completely and accurately. Return only the extracted text, nothing else.'
        );
      } catch (visionErr) {
        console.warn('Vision OCR failed:', visionErr.message);
        if (!contentToAnalyze) {
          return res.status(400).json({ error: 'Image OCR is currently unavailable. Please paste your notes as text.' });
        }
      }
    }

    if (!contentToAnalyze || contentToAnalyze.trim().length < 20) {
      return res.status(400).json({ error: 'Notes content is too short or could not be extracted.' });
    }

    const truncated = contentToAnalyze.slice(0, 12000);

    const systemPrompt = `You are an expert test creator. A student has provided their personal study notes and you must generate a high-quality test strictly based ONLY on the content in those notes. Do not add questions about topics not present in the notes.

Rules:
- Generate exactly ${numQuestions} questions
- Difficulty: ${difficulty}
- Question type: ${questionType} (MCQ = 4 options, True-False = 2 options)
- ${focusArea ? `Focus especially on: ${focusArea}` : 'Cover all topics evenly from the notes'}
- ${selectedExam ? `The student is preparing for ${selectedExam}, frame questions in that exam style` : ''}
- Every question must be directly answerable from the provided notes
- Explanations must reference the notes content

Return ONLY valid JSON with no extra text, no markdown fences:
{
  "title": "Test from My Notes",
  "subject": "From Notes",
  "duration": ${numQuestions * 2},
  "generatedFromNotes": true,
  "questions": [
    {
      "id": 1,
      "question": "question text",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correct": 0,
      "explanation": "explanation referencing the notes",
      "topic": "topic from notes"
    }
  ]
}`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Here are my study notes:\n\n${truncated}` }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const raw = completion.choices[0].message.content;
    const testData = parseJsonSafely(raw);

    res.json({ success: true, test: testData, extractedText: contentToAnalyze });
  } catch (err) {
    console.error('Generate test from notes error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to generate test from notes' });
  }
};

// ─── Generate Mock Exam ─────────────────────────────────────────────────────
export const generateMockExam = async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY is not set in .env" });
    const { selectedExam = 'General', subject, numQuestions = 20 } = req.body;

    const systemPrompt = `You are an expert exam paper setter for ${selectedExam}. Generate exactly ${numQuestions} questions for a full mock exam${subject ? ` from "${subject}"` : ''}, following ${selectedExam} exact pattern, marking scheme, and difficulty distribution.

Return ONLY valid JSON, no extra text:
{
  "title": "${selectedExam} Full Mock",
  "subject": "${subject || 'Mixed'}",
  "duration": <minutes>,
  "markingScheme": { "correct": 4, "wrong": -1, "unattempted": 0 },
  "questions": [
    {
      "id": 1,
      "question": "question text",
      "options": ["A", "B", "C", "D"],
      "correct": 0,
      "explanation": "explanation",
      "topic": "topic name",
      "marks": 4
    }
  ]
}`;

    const completion = await createGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate a ${numQuestions}-question ${selectedExam} mock exam.` }
      ],
      temperature: 0.7, max_tokens: 4000, top_p: 0.95,
    });

    const raw = completion.choices[0].message.content;
    const mockData = parseJsonSafely(raw);
    res.json(mockData);
  } catch (err) {
    console.error("Groq mock exam error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate mock exam" });
  }
};

// ─── Submit Test ────────────────────────────────────────────────────────────
export const submitTest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { exam, subject, testType, score, total, correct, wrong, skipped, timeTaken, topicBreakdown } = req.body;
    const normalizedExam = normalizeExamId(exam) || 'general';
    
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    const xpAwarded = total > 0 ? Math.floor((score / total) * 200) : 50;

    let testRecord = {
      id: `res_${Date.now()}`,
      user_id: userId,
      exam: normalizedExam,
      subject: subject || 'Mixed',
      test_type: testType || 'practice',
      score,
      total,
      correct: correct ?? 0,
      wrong: wrong ?? 0,
      skipped: skipped ?? 0,
      accuracy,
      time_taken: timeTaken,
      topic_breakdown: Array.isArray(topicBreakdown) ? topicBreakdown : [],
      created_at: new Date().toISOString()
    };

    // 1. Record test result
    await recordTestResult(userId, testRecord);

    // 2. Award XP
    try {
      await updateXP(userId, xpAwarded, 'test', `Completed ${subject} test with ${accuracy}% accuracy`);
    } catch (xpErr) {
      console.warn('XP award warning:', xpErr.message);
    }

    // 3. Send test result email (async, non-blocking)
    if (req.user?.email && req.user.email !== 'guest@rankrise.ai') {
      try {
        sendTestResultEmail(req.user.email, req.user.user_metadata?.name || 'Student', {
          exam,
          subject,
          score,
          total,
          accuracy,
          xpEarned: xpAwarded
        });
      } catch (emailErr) {
        console.warn('Email send warning:', emailErr.message);
      }
    }

    res.json({ success: true, xpEarned: xpAwarded, result: testRecord });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({ message: error.message || 'Failed to submit test' });
  }
};
