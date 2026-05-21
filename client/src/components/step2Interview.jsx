import React from 'react';
import maleVideo from '../assets/Videos/male-ai.mp4'
import femaleVideo from '../assets/Videos/female-ai.mp4'


const step2Interview = ({interviewData, onFinish}) => {

  const {interviewId, questions, userName}= interviewData;


  return (
    <div className='min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>
      <div className='w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden'>
        <div className='w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200'>
          <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-xl'>
          <video src= {femaleVideo}
          muted
          autoPlay
          loop
          className='w-full h-auto object-cover'
          /> 
          </div>       
          </div>
      </div>
    </div>
  );
}

export default step2Interview;
