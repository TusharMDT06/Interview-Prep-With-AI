import React from 'react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Step1Setup from '../components/step1Setup';
import Step2Interview from '../components/step2Interview';
import Step3Report from '../components/step3Report';

const InterviewPages = () => {
    const [step, setStep] = useState(1);
    const [interviewData, setInterviewData] = useState(null);
    const { userData, isLoading } = useSelector((state) => state.user);
    const navigate = useNavigate();

    useEffect(() => {
        if (!isLoading && !userData) {
            navigate('/');
        }
    }, [userData, isLoading, navigate]);

    if (isLoading) {
        return (
            <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
                <div className='text-center'>
                    <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4'></div>
                    <p className='text-gray-600'>Loading...</p>
                </div>
            </div>
        );
    }

    if (!userData) {
        return null;
    }

  return ( 
    <div className='min-h-screen bg-gray-50'>
      
      {step === 1 &&(
        <Step1Setup onStart={(data) =>{setInterviewData(data); setStep(2)}}/>
      )}

      {step === 2 &&(
        <Step2Interview interviewData={interviewData} onFinish={(report) => {setInterviewData(report); setStep(3);}}/>
      )}

      {step === 3 &&(
        <Step3Report reportData={interviewData} />
      )}
    </div>
  );
}

export default InterviewPages;
