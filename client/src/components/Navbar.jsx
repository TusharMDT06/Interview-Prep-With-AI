import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from "framer-motion";
import { FaRobot, FaCoins, FaUserAstronaut } from "react-icons/fa";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineLogout } from "react-icons/hi";
import axios from 'axios';
import { serverUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import Auth from '../pages/Auth'; 
import AuthModel from './AuthModel';


function Navbar() {
    const {userData} = useSelector((state) => state.user);
    const[showCreditPopus, setShowCreditPopups] = useState(false);
    const navigate = useNavigate()
    const [showUserPopup, setShowUserPopup] = useState(false);
    const dispatch = useDispatch();
    const [showAuth, setShowAuth] = useState(false);

    const handleLogout = async() => {
        try {
            console.log('Logout started...');
            await axios.get(serverUrl + '/api/auth/logout', {withCredentials: true});
            console.log('Logout successful');
            dispatch(setUserData(null));
            setShowCreditPopups(false);
            setShowUserPopup(false);
            navigate('/auth');
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    const handleResetCredits = async() => {
        try {
            const result = await axios.post(serverUrl + '/api/user/set-credits', { amount: 100 }, {withCredentials: true});
            dispatch(setUserData(result.data.user));
            alert('Credits reset to 100!');
        } catch (error) {
            console.error('Reset credits error:', error);
            alert('Failed to reset credits');
        }
    }
  return (
    <div className='bg-[#f3f3f3] flex justify-center px-4 pt-6'>
        <motion.div
          className='w-full max-w-6xl bg-white rounded-[24px] shadow-sm border border-gray-200 px-8 py-4 flex justify-between items-center relative'
          initial={{opacity:0, y: -40}}
          animate={{opacity:1, y:0}}
          transition={{duration: 0.8}}>

            <div className='flex items-center gap-3 cursor-pointer'>
                <div className='bg-black text-white p-2 rounded-lg'>
                    <FaRobot size={18} />
                    
                </div>
                <h1 className=' font-semibold hidden md:block text-lg'>AI Interview</h1>
            </div>

            <div className='flex items-center gap-6 relative'>
                <div className='relative'>
                    <button onClick={()=> {
                        if(!userData){
                            setShowAuth(true)
                            return;
                        }
                        setShowCreditPopups(!showCreditPopus); setShowUserPopup(false)}} className='flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-shadow-md cursor-pointer hover:bg-gray-200 transition'>
                        <FaCoins size={18} />
                        {userData?.credit || 0}
                    </button>

                    {showCreditPopus && (
                        <div className='absolute right-[-50px] mt-3 w-64 bg-white shadow-xl border border-gray-300 rounded p-5 z-50'>
                            <p className='text-sm text-gray-600 mb-4'>Need more credit to continue interview?</p>
                            <button onClick={()=> navigate('/pricing')} className='w-full bg-green-300 text-white py-2 rounded-lg text-sm cursor-pointer hover:bg-green-50'>Buy more credit</button>
                        </div>
                    )}
                </div>
                <motion.div 
                whileHover={{opacity:0.9,scale:1.09}}
                whileTap={{opacity:1, scale:0.90}}
                className='relative'>
                    <button onClick={()=> {
                         if(!userData){
                            setShowAuth(true)
                            return;
                        }
                        setShowUserPopup(!showUserPopup); setShowCreditPopups(false)}} className='w-9 h-9 bg-black text-white rounded-full flex items-center justify-center font-semibold cursor-pointer'>
                        {userData ? userData?.name.slice(0,1). toUpperCase() : <FaUserAstronaut size={16} />}
                    </button>

                    {showUserPopup && (
                        <div className='absolute right-0 mt-3 w-48 bg-white shadow-xl border border-gray-200 rounded-xl p-4 z-50'>
                            <p className='text-md text-blue-500 font-medium mb-3'>{userData?.name}</p>

                            <button className='w-full text-left text-sm py-2 hover:text-black text-gray-600'>Interview History</button>
                            <button onClick={handleResetCredits} className='w-full text-left text-sm py-2 hover:text-green-600 text-gray-600'>Reset Credits to 100</button>
                            <button onClick={handleLogout} className='w-full text-left text-sm py-2 flex items-center gap-2 text-red-500'>
                                <HiOutlineLogout size={16} />
                               LogOut </button> 
                        </div>
                    )}
                </motion.div>
            </div>

        </motion.div>

        {showAuth && <AuthModel onclose = {()=> setShowAuth(false)}/>}
       


    </div>
  );
}

export default Navbar;
