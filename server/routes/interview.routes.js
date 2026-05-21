import express from 'express';
import isAuth from '../middleware/isAuth.js';
import { analyzeResume, finishInterview, generateQuestion, submitAnswers } from '../controllers/interview.controller.js';
import { upload } from '../middleware/multer.js';



const interviewRouter = express.Router();

interviewRouter.post("/resume", isAuth, upload.single('resume'), analyzeResume);
interviewRouter.post("/generate-questions", isAuth, generateQuestion);
interviewRouter.post("/submit-answers", isAuth, submitAnswers);
interviewRouter.post("/finish", isAuth, finishInterview);

export default interviewRouter;