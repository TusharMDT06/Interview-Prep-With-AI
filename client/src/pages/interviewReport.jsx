import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';
import { FaArrowLeft, FaStar, FaComments, FaBrain, FaCheck } from 'react-icons/fa';
import { motion } from 'motion/react';

const ScoreRing = ({ score, label, color, icon }) => {
  const pct = (score / 10) * 100;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r={radius} stroke="#e5e7eb" strokeWidth="8" fill="none" />
          <circle
            cx="44"
            cy="44"
            r={radius}
            stroke={color}
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm">{icon}</span>
          <span className="text-base font-bold text-gray-800">{score}</span>
        </div>
      </div>
      <span className="text-xs text-gray-500 font-medium">{label}</span>
    </div>
  );
};

const InterviewReport = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/interview/report/${id}`, { withCredentials: true });
        setReport(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load report.');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const getScoreColor = (score) => {
    if (score >= 7) return 'text-emerald-600';
    if (score >= 4) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score) => {
    if (score >= 7) return 'bg-emerald-50 border-emerald-200';
    if (score >= 4) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  const getPerformanceLabel = (score) => {
    if (score >= 8) return { label: 'Excellent', color: '#10b981' };
    if (score >= 6) return { label: 'Good', color: '#3b82f6' };
    if (score >= 4) return { label: 'Average', color: '#f59e0b' };
    return { label: 'Needs Improvement', color: '#ef4444' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Loading your report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50 flex items-center justify-center">
        <div className="bg-white p-10 rounded-2xl shadow text-center max-w-md">
          <p className="text-red-500 font-semibold text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/history')}
            className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition"
          >
            Back to History
          </button>
        </div>
      </div>
    );
  }

  const perf = getPerformanceLabel(report.finalScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/history')}
            className="p-3 rounded-full bg-white shadow hover:shadow-md transition"
          >
            <FaArrowLeft className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Interview Report</h1>
            <p className="text-gray-500 mt-1">Detailed performance analysis</p>
          </div>
        </div>

        {/* Final Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 mb-6"
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Big Score */}
            <div className="flex flex-col items-center">
              <div className="relative w-36 h-36">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" stroke="#e5e7eb" strokeWidth="10" fill="none" />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    stroke={perf.color}
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 50}
                    strokeDashoffset={2 * Math.PI * 50 - (report.finalScore / 10) * 2 * Math.PI * 50}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1.2s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-gray-800">{report.finalScore}</span>
                  <span className="text-xs text-gray-400 font-medium">/10</span>
                </div>
              </div>
              <span className="mt-3 px-4 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: `${perf.color}20`, color: perf.color }}>
                {perf.label}
              </span>
            </div>

            {/* Skill Rings */}
            <div className="flex-1 flex flex-wrap justify-center md:justify-around gap-6">
              <ScoreRing
                score={report.confidence}
                label="Confidence"
                color="#10b981"
                icon={<FaStar className="text-emerald-500 text-xs" />}
              />
              <ScoreRing
                score={report.communication}
                label="Communication"
                color="#3b82f6"
                icon={<FaComments className="text-blue-500 text-xs" />}
              />
              <ScoreRing
                score={report.correctness}
                label="Correctness"
                color="#8b5cf6"
                icon={<FaBrain className="text-purple-500 text-xs" />}
              />
            </div>
          </div>
        </motion.div>

        {/* Question Breakdown */}
        <h2 className="text-xl font-bold text-gray-700 mb-4 ml-1">Question-wise Breakdown</h2>
        <div className="flex flex-col gap-4">
          {report.questionWiseScore.map((q, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={`bg-white rounded-2xl border p-6 shadow-sm ${getScoreBg(q.score)}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Question {i + 1}</span>
                  </div>
                  <p className="text-gray-800 font-semibold text-base leading-relaxed mb-3">{q.question}</p>

                  {q.feedback && (
                    <div className="flex items-start gap-2 mt-2">
                      <FaCheck className="text-emerald-500 mt-0.5 flex-shrink-0" size={12} />
                      <p className="text-gray-600 text-sm italic">{q.feedback}</p>
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0 text-right">
                  <span className={`text-2xl font-extrabold ${getScoreColor(q.score)}`}>{q.score}</span>
                  <span className="text-gray-400 text-sm">/10</span>
                </div>
              </div>

              {/* Mini progress bar */}
              <div className="mt-4 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${(q.score / 10) * 100}%`,
                    backgroundColor: q.score >= 7 ? '#10b981' : q.score >= 4 ? '#f59e0b' : '#ef4444'
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <button
            onClick={() => navigate('/history')}
            className="flex-1 py-3 rounded-2xl border border-gray-200 bg-white text-gray-700 font-semibold hover:shadow-md transition"
          >
            Back to History
          </button>
          <button
            onClick={() => navigate('/interview')}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-semibold shadow-lg hover:opacity-90 transition"
          >
            Start New Interview
          </button>
        </div>

      </div>
    </div>
  );
};

export default InterviewReport;
