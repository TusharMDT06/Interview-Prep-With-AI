import express from 'express';
import { getCurrentUser, addCredits, setCredits } from '../controllers/user.controller.js';
import isAuth from '../middleware/isAuth.js';


const userRouter = express.Router();

userRouter.get("/current-user", isAuth, getCurrentUser)
userRouter.post("/add-credits", isAuth, addCredits)
userRouter.post("/set-credits", isAuth, setCredits)


export default userRouter;