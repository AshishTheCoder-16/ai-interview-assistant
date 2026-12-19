"use client";

import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { Clock, Info, Loader2Icon, Video } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/services/supabaseClient";
import { toast } from "sonner";
import { InterviewDataContext } from "@/context/InterviewDataContext";

function Interview() {
  const { interview_id } = useParams();
  const [interviewData, setInterviewData] = useState(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { setInterviewInfo } = useContext(InterviewDataContext);
  const router = useRouter();

  // Fetch interview details on page load
  useEffect(() => {
    if (interview_id) {
      getInterviewDetails();
    }
  }, [interview_id]);

  const getInterviewDetails = async () => {
    setLoading(true);
    try {
      const { data: Interviews, error } = await supabase
        .from("interviews")
        .select("jobPosition, jobDescription, duration, type")
        .eq("interview_id", interview_id);

      if (error) {
        console.error(error);
        toast.error("Failed to fetch interview details");
        setLoading(false);
        return;
      }

      if (!Interviews || Interviews.length === 0) {
        toast.error("Incorrect Interview Link");
        setLoading(false);
        return;
      }

      setInterviewData(Interviews[0]);
      console.log("Interview fetched:", Interviews[0]);
    } catch (e) {
      console.error(e);
      toast.error("Failed to fetch interview details");
    } finally {
      setLoading(false);
    }
  };

  const onJoinInterview = async () => {
    if (!userName || !userEmail) {
      toast.error("Please enter your full name and email");
      return;
    }

    setLoading(true);
    try {
      const { data: Interviews, error } = await supabase
        .from("interviews")
        .select("*")
        .eq("interview_id", interview_id);

      if (error || !Interviews || Interviews.length === 0) {
        console.error("Error fetching interview:", error);
        toast.error("Unable to join interview");
        return;
      }

     
      setInterviewInfo({
        userName: userName,
        userEmail: userEmail,
        interviewData: Interviews[0],
      });

    
      router.push(`/interview/${interview_id}/start`);
    } catch (e) {
      console.error("Error joining interview:", e);
      toast.error("Failed to join interview");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-10 md:px-28 lg:px-48 xl:px-80 mt-7">
      <div className="flex flex-col items-center justify-center border rounded-lg bg-white p-7 lg:px-33 xl:px-52 mb-20">
        <Image
          src={"/logo.png"}
          alt="logo"
          width={200}
          height={100}
          className="w-[100px]"
        />
        <h2 className="mt-3">AI-Powered Interview Platform</h2>

        <Image
          src={"/interview.png"}
          alt="interview"
          width={500}
          height={500}
          className="w-[280px] my-6"
        />

        <h2 className="font-bold text-xl">{interviewData?.jobPosition}</h2>
        <h2 className="flex gap-2 items-center text-gray-500 mt-3">
          <Clock className="h-4 w-4" />
          {interviewData?.duration} Minutes
        </h2>

        <div className="w-full mt-4">
          <h2>Enter Your Full Name</h2>
          <Input
            placeholder="e.g. Ashish Bonde"
            value={userName}
            onChange={(event) => setUserName(event.target.value)}
          />
        </div>

        <div className="w-full mt-4">
          <h2>Enter Your Email</h2>
          <Input
            placeholder="e.g. ashishbonde@gmail.com"
            value={userEmail}
            onChange={(event) => setUserEmail(event.target.value)}
          />
        </div>

        <div className="p-3 bg-blue-100 flex gap-4 rounded-lg mt-5">
          <Info className="text-primary" />
          <div>
            <h2 className="font-bold">Before you begin</h2>
            <ul>
              <li className="text-sm text-primary">
                - Test your camera and microphone
              </li>
              <li className="text-sm text-primary">
                - Ensure you have a stable internet connection
              </li>
              <li className="text-sm text-primary">
                - Find a quiet place for the interview
              </li>
            </ul>
          </div>
        </div>

        <Button
          className="mt-5 w-full font-bold flex items-center justify-center gap-2"
          disabled={loading || !userName || !userEmail}
          onClick={onJoinInterview}
        >
          <Video />
          Join Interview
          {loading && <Loader2Icon className="ml-2 animate-spin" />}
        </Button>
      </div>
    </div>
  );
}

export default Interview;
