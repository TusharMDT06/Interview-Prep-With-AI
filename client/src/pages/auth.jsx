import React from 'react';
import { FaRobot } from "react-icons/fa";
import { IoSparklesSharp } from "react-icons/io5";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
// eslint-disable-next-line no-unused-vars
import { motion } from "motion/react"
import { serverUrl } from '../App';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice.js';
function Auth({isModel=false}) {

  const dispatch = useDispatch()

  const handleGoogleSignIn = async() => {
    try {
      console.log('Starting Google Sign In...');
      const response = await signInWithPopup(auth, provider);
      console.log('Firebase response:', response);
      
      let User = response.user;
      let name = User.displayName;
      let email = User.email;
      
      console.log('Sending user data to server:', {name, email});
      const result = await axios.post(serverUrl + "/api/auth/google", {name, email}, {withCredentials: true});
      console.log('Server response:', result.data);
      
      dispatch(setUserData(result.data));
    } catch (error) {
      console.error('Sign in error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      dispatch(setUserData(null));
    }
  };

  return (
    <div className={'w-full ' + (isModel ? "py-4" : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-20")}>

     <motion.div 
      initial = {{opacity:0, y: -40}}
      animate = {{opacity:1, y:0}}
      transition = {{duration: 1.5}}
       className={'w-full ' + (isModel ? "max-w-md p-8 rounded-3xl  backdrop-blur-md border border-white/10" : "max-w-lg p-12 rounded-4xl bg-white shadow-2xl border border-gray-200")}>
        <div className='flex items-center justify-center gap-3 mb-6'>
          <div className='bg-black text-white p-2 rounded-lg'>
            <FaRobot size={18} />
          </div>
          <h2 className='font-semibold text-lg'>interview.AI</h2>
        </div>
        
        <h1 className='text-2xl md:text-3xl font-semibold text-center leading-snug mb-4'>
          Continue with
          <span className='bg-green-200 text-green-600 px-3 py-1 rounded-full inline-flex items-center gap-2'>
            <IoSparklesSharp size={18} />
            AI Smart Interview
          </span>
        </h1>

        <p className='text-gray-500 text-center text-sm md:text-base leading-relaxed mb-8'>
          Sign into start AI powered mock interview, track your progess, and unlock detailed performance insights.
        </p>
        
        <motion.button
        whileHover={{opacity:0.9,scale:1.09}}
        whileTap={{opacity:1, scale:0.90}}
          onClick={handleGoogleSignIn}
          className='w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md hover:opacity-90 transition-opacity'
        >
          <FcGoogle size={20} />
          Sign in with Google
        </motion.button>
      </motion.div>
    </div>
  );
}

export default Auth;
