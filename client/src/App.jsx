import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/home";
import Auth from "./pages/auth";
import { useEffect } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUserData } from "./redux/userSlice.js";
import InterviewPages from "./pages/interviewPages.jsx";
import InterviewHistory from "./pages/interviewHistory.jsx";
import Pricing from "./pages/pricing.jsx";
import InterviewReport from "./pages/interviewReport.jsx";

export const serverUrl = "https://interview-prep-with-ai-vr9m.onrender.com";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await axios.get(serverUrl + "/api/user/current-user", {withCredentials: true});
        dispatch(setUserData(res.data));
      } catch (error) {
        console.log(error);
        dispatch(setUserData(null));
      }
    };
    getUser();
  }, [dispatch]);
  return (
    <Routes>
      <Route path="/" element={<Home/>} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/interview" element={<InterviewPages />} />
      <Route path="/history" element={<InterviewHistory />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/report/:id" element={<InterviewReport />} />
     
    </Routes>
  );
}

export default App;
