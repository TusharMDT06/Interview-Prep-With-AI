import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/connectdb.js';
import cookieparser from 'cookie-parser';
import cors from 'cors';
import paymentRouter from './routes/payment.routes.js';

dotenv.config();
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import interviewRouter from './routes/interview.routes.js';



const app = express();

app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true

}))
const PORT = process.env.PORT || 6000;

app.use(express.json());
app.use(cookieparser());
app.use('/api/auth', authRouter)
app.use('/api/user', userRouter)
app.use('/api/interview', interviewRouter)
app.use("/api/payment" , paymentRouter)

const startServer = async () => {
    await connectDB();
    const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use. Please free the port and restart.`);
            process.exit(1);
        } else {
            console.error('Server error:', err);
            process.exit(1);
        }
    });

    // Graceful shutdown for nodemon restarts
    const shutdown = () => {
        server.close(() => {
            process.exit(0);
        });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
};

startServer();