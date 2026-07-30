import fs from 'fs';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { askAi } from '../services/openRouter.services.js';   
import Interview from '../models/interview.model.js';
import User from '../models/usermodel.js';

export const analyzeResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const filePath = req.file.path;
        const fileBuffer = await fs.promises.readFile(filePath);
        const unit8Array = new Uint8Array(fileBuffer);

        const pdf = await pdfjsLib.getDocument({ data: unit8Array }).promise;

        let resumeText = '';
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            resumeText += pageText + '\n';
        }
        
        resumeText = resumeText.replace(/\s+/g, ' ').trim();
        
        const message =[
            {
                role : "system",
                content : `You are a resume analyzer. Extract the following information from the resume and return ONLY valid JSON (no markdown, no extra text).
Return this exact format:
{"role": "job title", "experience": "years and description", "projects": ["project1", "project2"], "skills": ["skill1", "skill2"]}`
            },
            {
                role: "user",
                content: `Analyze this resume and extract the data:\n\n${resumeText}`
            }
        ];

        const aiResponse = await askAi(message);
        
        // Extract JSON from response (handle markdown code blocks if present)
        let jsonStr = aiResponse.trim();
        
        // Remove markdown code blocks if present
        if (jsonStr.includes('```json')) {
            jsonStr = jsonStr.split('```json')[1].split('```')[0].trim();
        } else if (jsonStr.includes('```')) {
            jsonStr = jsonStr.split('```')[1].split('```')[0].trim();
        }
        
        // Try to find JSON object
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }

        console.log('Cleaned response:', jsonStr);
        
        const parsed = JSON.parse(jsonStr);

        fs.unlinkSync(filePath);

        res.json({
            role: parsed.role || 'Not specified',
            experience: parsed.experience || 'Not specified',
            projects: Array.isArray(parsed.projects) ? parsed.projects : [],
            skills: Array.isArray(parsed.skills) ? parsed.skills : [],
            resumeText

        })
    } catch (error) {
        console.log('Resume analysis error:', error.message);
        console.log('Error stack:', error.stack);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
       return res.status(500).json({ message: `Error analyzing resume: ${error.message}` });
    }
}


export const generateQuestion = async (req, res) => {
    try {
        let {role, experience, mode, resumeText, projects, skills} = req.body;

        role= role?.trim();
        experience = experience?.trim();
        mode= mode?.trim();

        if (!role || !experience || !mode) {
            return res.status(400).json({ message: 'Role, experience, and mode are required.' });
        }

        const user= await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // Check if user has enough credits
        if (user.credit < 5) {
            return res.status(402).json({ message: `Insufficient credits. You have ${user.credit} credits but need 5.` });
        }

        const projectText = Array.isArray(projects) && projects.length > 0 ? `Projects: ${projects.join(', ')}.` : 'None';
        const skillText = Array.isArray(skills) && skills.length > 0 ? `Skills: ${skills.join(', ')}.` : 'None';

        const safeResume = resumeText?.trim()  || "None";

        const userPrompt = `I am applying for the role of ${role} with ${experience} of experience. ${projectText} ${skillText} Resume summary: ${safeResume}`;
        if (!userPrompt.trim()) {
            return res.status(400).json({ message: 'Generated user prompt is empty.' });
        }

        const messages = [

      {
        role: "system",
        content: `
       You are a real human interviewer conducting a professional interview.

        Speak in simple, natural English as if you are directly talking to the candidate.

         Generate exactly 5 interview questions.

         Strict Rules:
- Each question must contain between 15 and 25 words.
- Each question must be a single complete sentence.
- Do NOT number them.
- Do NOT add explanations.
- Do NOT add extra text before or after.
- One question per line only.
- Keep language simple and conversational.
- Questions must feel practical and realistic.

Difficulty progression:
Question 1 → easy  
Question 2 → easy  
Question 3 → medium  
Question 4 → medium  
Question 5 → hard  

Make questions based on the candidate’s role, experience,interviewMode, projects, skills, and resume details.
`
      }
      ,
      {
        role: "user",
        content: userPrompt
      }
    ];

    const aiResponse = await askAi(messages);

   if (!aiResponse || typeof aiResponse !== 'string' || aiResponse.trim() === '') {
    return res.status(500).json({ message: 'AI did not return any questions.' });
   }

    const questions = aiResponse.split('\n').map(q => q.trim()).filter(q => q.length > 0).slice(0, 5);

      if (questions.length < 5) {
        console.log('Unexpected number of questions generated:', questions.length, 'questions');
        console.log('Questions:', questions);
        return res.status(500).json({ message: `AI generated only ${questions.length} questions instead of 5. Please try again.` });
      }

        user.credit -= 5;
        await user.save();

        const newInterview = await Interview.create({
            userId: req.userId,
            role,
            experience,
            mode,
            resumeText: safeResume,
            questions: questions.map((q, index) => ({ question: q, difficulty:["easy", "easy", "medium", "medium", "hard"][index], timeLimit: [60, 60, 90, 90, 120][index] })),
        })


        res.json({ interviewId: newInterview._id,
            creditLeft: user.credit,
            userName: user.name,
            questions: newInterview.questions
         });
    } catch (error) {
        console.log('Question generation error:', error.message);
        console.log('Error stack:', error.stack);
       return res.status(500).json({ message: `Error generating questions: ${error.message}` });
    }
}


export const submitAnswers = async (req, res) => {
    try {
        const { interviewId, questionIndex, answer, answers, timeTaken } = req.body;
        const userAnswer = answer || answers; // support both singular and plural
        const interview = await Interview.findById(interviewId);
        const question = interview.questions[questionIndex];
        if (!userAnswer) {
            question.score = 0;
            question.feedback = 'you did not submit answers for this question.';
            question.answer = '';
            await interview.save();

            return res.json({feedback: question.feedback, score: question.score});
        }

        if (timeTaken > question.timeLimit) {
            question.score = 0;
            question.feedback = 'You took too long to answer this question.';
            question.answer = '';
            await interview.save();

            return res.json({feedback: question.feedback, score: question.score});
        }


        const messages = [
      {
        role: "system",
        content: `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence – Does the answer sound clear, confident, and well-presented?
2. Communication – Is the language simple, clear, and easy to understand?
3. Correctness – Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, score low.
- If the answer is strong and detailed, score high.
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
`
      }
      ,
      {
        role: "user",
        content: `
Question: ${question.question}
Answer: ${userAnswer}
`
      }
    ];

    const aiResponse = await askAi(messages);

    const parsed = JSON.parse(aiResponse);

        question.score = parsed.finalScore;
        question.feedback = parsed.feedback;
        question.answer = userAnswer;
        question.confident = parsed.confidence;
        question.communication = parsed.communication;
        question.correctness = parsed.correctness;
        await interview.save();

        return res.status(200).json({feedback:parsed.feedback})

    } catch (error) {
        return res.status(500).json({ message: `Error submitting answer: ${error.message}` });
    }
};

export const getMyInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({ userId: req.userId }).sort({ createdAt: -1 });
        return res.status(200).json(interviews);
    } catch (error) {
        return res.status(500).json({ message: `Error retrieving interviews: ${error.message}` });
    }
};

export const getInterviewReport = async (req, res) => {
    try {
        const { id } = req.params;
        const interview = await Interview.findOne({ _id: id, userId: req.userId });
        if (!interview) {
            return res.status(404).json({ message: 'Interview report not found.' });
        }

        const totalQuestions = interview.questions.length;
        const totalConfidence = interview.questions.reduce((sum, q) => sum + (q.confident || 0), 0);
        const totalCommunication = interview.questions.reduce((sum, q) => sum + (q.communication || 0), 0);
        const totalCorrectness = interview.questions.reduce((sum, q) => sum + (q.correctness || 0), 0);

        const confidence = totalQuestions ? Number((totalConfidence / totalQuestions).toFixed(1)) : 0;
        const communication = totalQuestions ? Number((totalCommunication / totalQuestions).toFixed(1)) : 0;
        const correctness = totalQuestions ? Number((totalCorrectness / totalQuestions).toFixed(1)) : 0;

        return res.status(200).json({
            finalScore: interview.finalScore || 0,
            confidence,
            communication,
            correctness,
            questionWiseScore: interview.questions.map(q => ({
                question: q.question,
                score: q.score || 0,
                feedback: q.feedback || ''
            }))
        });
    } catch (error) {
        return res.status(500).json({ message: `Error retrieving interview report: ${error.message}` });
    }
};

export const finishInterview = async (req, res) => {
        try {
            const { interviewId } = req.body;
            const interview = await Interview.findById(interviewId);
            if (!interview) {
                return res.status(404).json({ message: 'Interview not found.' });
            }

            const totalQuestions = interview.questions.length;
            let totalScore = 0;
            let totalConfidence = 0;
            let totalCommunication = 0;
            let totalCorrectness = 0;

            interview.questions.forEach(q => {
                totalScore += q.score || 0;
                totalConfidence += q.confident || 0;
                totalCommunication += q.communication || 0;
                totalCorrectness += q.correctness || 0;
            });

            const finalScore = totalQuestions
            ? totalScore / totalQuestions
            : 0;
            const averageConfidence = totalQuestions
            ? totalConfidence / totalQuestions
            : 0;
            const averageCommunication = totalQuestions
            ? totalCommunication / totalQuestions
            : 0;
            const averageCorrectness = totalQuestions
            ? totalCorrectness / totalQuestions
            : 0;

            interview.finalScore = finalScore;
            interview.status = 'Completed';

            await interview.save();

            return res.status(200).json({
                finalScore: Number(finalScore.toFixed(1)),
                confidence: Number(averageConfidence.toFixed(1)),
                communication: Number(averageCommunication.toFixed(1)),
                correctness: Number(averageCorrectness.toFixed(1)),
                questionWiseScore: interview.questions.map(q => ({
                    question: q.question,
                    score: q.score || 0,
                    feedback: q.feedback || '',
                    confident: q.confident || 0,
                    communication: q.communication || 0,
                    correctness: q.correctness || 0
                }))
            });


        } catch (error) {
            return res.status(500).json({ message: `Error finishing interview: ${error.message}` });
        }
    }