import React from 'react';

const Timer = ({ timeLeft, totalTime }) => {
  const percentage = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  
  // Choose color based on percentage
  const strokeColor = percentage > 50 ? 'text-emerald-500' : percentage > 25 ? 'text-yellow-500' : 'text-red-500';

  const formatTime = (timeInSeconds) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          className="text-gray-200 stroke-current"
          strokeWidth="8"
          fill="transparent"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          className={`${strokeColor} stroke-current transition-all duration-1000 ease-linear`}
          strokeWidth="8"
          fill="transparent"
          strokeDasharray="283"
          strokeDashoffset={283 - (283 * percentage) / 100}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-gray-800">
          {formatTime(timeLeft)}
        </span>
        <span className="text-xs text-gray-500 font-medium mt-1">
          remaining
        </span>
      </div>
    </div>
  );
};

export default Timer;
