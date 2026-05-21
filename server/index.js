import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/connectdb.js';
import cookieparser from 'cookie-parser';
import cors from 'cors';

dotenv.config();
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import interviewRouter from './routes/interview.routes.js';



const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true

}))
const PORT = process.env.PORT || 6000;


app.use(express.json());
app.use(cookieparser());
app.use('/api/auth', authRouter)
app.use('/api/user', userRouter)
app.use('/api/interview', interviewRouter)

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    connectDB();
});