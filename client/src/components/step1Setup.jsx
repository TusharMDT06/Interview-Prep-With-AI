import { motion } from "motion/react";
import { FaUserTie, FaBriefcase, FaFileUpload, FaMicrophoneAlt, FaChartLine } from 'react-icons/fa';
import { useState } from 'react';
import axios from 'axios';
import { serverUrl } from '../App';
import { useDispatch, useSelector } from "react-redux";
import { setLoading, setUserData } from "../redux/userSlice";

const Step1Setup = ({onStart}) => {
  const {userData} = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const[role, setRole] = useState("");
  const[experience, setExperience] = useState("");
  const[mode, setMode] = useState("Technical");
  const[resumeFile, setResumeFile] = useState(null);
  const[resumeText, setResumeText] = useState("");
  const[analysisDone, setAnalysisDone] = useState(false);
  const[analyzing, setAnalyzing] = useState(false);
  const[error, setError] = useState("");
  const[skills, setSkills] = useState([]);
  const[projects, setProjects] = useState([]);
  const[loading, setIsLoading] = useState(false);


  const handleUploadResume = async () => {
    if (!resumeFile || analyzing) return;
    setAnalyzing(true);
    setError("");
    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      const result = await axios.post(serverUrl +"/api/interview/resume", formData, {
        withCredentials: true,
        timeout: 30000
      })

      console.log("Resume Analysis Result:", result.data);
      
      // Validate response data
      if (!result.data.role || !result.data.experience) {
        throw new Error('Resume analysis incomplete - missing required fields');
      }

      setRole(result.data.role);
      setExperience(result.data.experience);
      setSkills(result.data.skills || []);
      setProjects(result.data.projects || []);
      setResumeText(result.data.resumeText);
      setAnalysisDone(true);
      setAnalyzing(false);
      
    } catch (error) {
      console.log("Error analyzing resume:", error);
      let errorMessage = "Failed to analyze resume. Please try again.";
      
      if (error.response?.status === 400) {
        errorMessage = "No file uploaded or file is invalid";
      } else if (error.response?.status === 500) {
        errorMessage = error.response?.data?.message || "Server error - please check your resume format";
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = "Request timeout - resume file may be too large";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      setAnalyzing(false);
    }
  }

  const handleStart = async () =>{
    // Validate resume analysis is done
    if (!analysisDone) {
      setError("Please analyze your resume first");
      return;
    }

    setIsLoading(true);
    setError("");
    
    try {
      const result = await axios.post(serverUrl + "/api/interview/generate-questions", {
        role, experience, mode, resumeText, skills, projects
      }, {
        withCredentials: true,
        timeout: 30000
      })
      console.log("Generated Questions:", result.data);
      if(userData){
        dispatch(setUserData({...userData, credit: result.data.creditLeft}));
      }
      setIsLoading(false);
      onStart(result.data);


    } catch (error) {
      console.log("Error generating questions:", error);
      let errorMessage = "Failed to generate questions. Please try again.";
      
      if (error.response?.status === 500) {
        errorMessage = error.response?.data?.message || "Server error - please try again later";
      } else if (error.response?.status === 400) {
        errorMessage = "Please fill all required fields";
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = "Request timeout - please try again";
      }
      
      setError(errorMessage);
      setIsLoading(false);
    }
  }





  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className='min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-400 px-4'>

        <div className='w-full max-w-6xl bg-white rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden'>

          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className='relative bg-gradient-to-br from-green-50 to-green-200 flex flex-col justify-center p-10'>
            <h2 className='text-4xl font-bold text-gray-800 mb-6'>Welcome Start your AI Interview</h2>
            <p className='text-gray-600 mb-10'>
              Practice real interview scenarious powered by AI. Improve communication, techinal skills and with confidence!
            </p>

            <div className='space-y-5'>
              {[
                { icon: <FaUserTie className='text-green-500 text-xl' />, text: 'Personalized Interview Experience' },
                { icon: <FaMicrophoneAlt className='text-green-500 text-xl' />, text: 'Voice Analysis' },
                { icon: <FaChartLine className='text-green-500 text-xl' />, text: 'Performance Analytics' },
              ].map((item, index) => (
                <motion.div key={index}
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.15 }}
                whileHover={{ scale: 1.05 }}
                 className='flex items-center space-x-4 bg-white p-4 rounded-xl shadow-sm cursor-pointer'>
                  {item.icon}
                  <span className='text-gray-700 font-medium'>{item.text}</span>
                </motion.div>
              ))
            }
            </div>

          </motion.div>



          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
           className='p-12 bg-white'>
            <h2 className='text-3xl font-bold text-gray-800 mb-8'>Setup Your Interview</h2>

            {analysisDone && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className='mb-8 p-6 bg-green-50 border-2 border-green-200 rounded-xl'>
                <h3 className='text-xl font-bold text-green-800 mb-4'>✓ Resume Analyzed Successfully</h3>
                
                <div className='space-y-4'>
                  <div>
                    <p className='text-sm font-semibold text-gray-600 mb-1'>ROLE</p>
                    <p className='text-lg font-bold text-green-700'>{role}</p>
                  </div>
                  
                  <div>
                    <p className='text-sm font-semibold text-gray-600 mb-1'>EXPERIENCE</p>
                    <p className='text-gray-700 leading-relaxed'>{experience}</p>
                  </div>
                  
                  {skills && skills.length > 0 && (
                    <div>
                      <p className='text-sm font-semibold text-gray-600 mb-2'>SKILLS</p>
                      <div className='flex flex-wrap gap-2'>
                        {skills.map((skill, idx) => (
                          <span key={idx} className='bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium'>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {projects && projects.length > 0 && (
                    <div>
                      <p className='text-sm font-semibold text-gray-600 mb-2'>PROJECTS</p>
                      <ul className='space-y-1'>
                        {projects.map((project, idx) => (
                          <li key={idx} className='text-gray-700 flex items-start'>
                            <span className='text-green-600 mr-2'>•</span>
                            <span>{project}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            <div className='space-y-6'>

              {!analysisDone && (
                <>
                  <div className='relative'>
                    <FaUserTie className='absolute top-4 left-4 text-gray-400' />

                    <input type="text" placeholder="Enter Role" 
                    className='w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'
                    onChange={(e)=>setRole(e.target.value)} value={role}/>

                  </div>


                  <div className='relative'>
                    <FaBriefcase className='absolute top-4 left-4 text-gray-400' />

                    <input type="text" placeholder="Experience (e.g. 3 years in software development)" 
                    className='w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'
                    onChange={(e)=>setExperience(e.target.value)} value={experience}/>

                  </div>
                </>
              )}

              <select value={mode}
              onChange={(e)=>setMode(e.target.value)}
               className='w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'>
                <option value="Technical">Technical Interview</option>
                <option value="HR">HR Interview</option>
              </select>

              {!analysisDone && (
                <motion.div
                whileHover={{scale:1.06}}
                onClick={()=>document.getElementById("resumeUpload").click()}
                 className='border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition'>

                  <FaFileUpload className='mx-auto mb-4 text-green-600 text-4xl' />
                  <input type="file" accept=".pdf,.doc,.docx" className='hidden' id='resumeUpload' onChange={(e)=>setResumeFile(e.target.files[0])}/>
                  <p className='text-gray-600 font-medium'>{resumeFile ? resumeFile.name : "click to upload resume (optional)"}</p>

                  {error && (
                    <p className='text-red-500 text-sm mt-2'>{error}</p>
                  )}

                  {resumeFile && (
                    <motion.button
                    whileHover={{scale:1.05}}
                    onClick={(e)=>{e.stopPropagation();handleUploadResume()}}
                    className='mt-4 bg-gray-900 hover:bg-gray-600 text-white py-2 px-5 rounded-xl transition'>
                      {analyzing ? "Analyzing..." : "Analyze Resume"}
                    </motion.button>
                )}
                </motion.div>
              )}

              <div className='flex justify-center'>
                <motion.button 
                onClick={handleStart}
                disabled={!analysisDone || loading}
                whileHover={{scale:1.05}}
                whileTap={{scale: 0.95}}
                className='disabled:bg-gray-600 bg-green-600 hover:bg-green-700 text-white py-3 px-12 rounded-full text-lg font-semibold transition duration-300 shadow-md'>
                  {loading ? "Starting..." : "Start Interview"}
                </motion.button>
              </div>

              {error && analysisDone && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className='mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg'>
                  <p className='text-red-700 font-medium'>{error}</p>
                </motion.div>
              )}

            </div>
           </motion.div>

        </div>
      
    </motion.div>
  );
}

export default Step1Setup;
