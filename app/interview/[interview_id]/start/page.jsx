"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import { InterviewDataContext } from "@/context/InterviewDataContext";
import { Phone, Timer, Mic, Loader2Icon } from "lucide-react";
import Image from "next/image";
import Vapi from "@vapi-ai/web";
import { toast } from "sonner";
import { supabase } from "@/services/supabaseClient";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

export default function StartInterview() {
  const { interviewInfo } = useContext(InterviewDataContext);
  const { interview_id } = useParams();
  const router = useRouter();

  /* ================= VAPI ================= */
  const vapi = useMemo(() => {
    return new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);
  }, []);

  /* ================= STATE ================= */
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [interviewEnded, setInterviewEnded] = useState(false);

  const maxAttempts = 3;
  const maxDuration =
    (interviewInfo?.interviewData?.duration || 10) * 60;

  /* ================= TIMER ================= */
  useEffect(() => {
    if (!timerRunning) return;

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning]);

  /* ================= AUTO STOP ================= */
  useEffect(() => {
    if (elapsedTime >= maxDuration && timerRunning) {
      toast("Interview ended — Time limit reached ⏱️");
      stopInterview();
    }
  }, [elapsedTime, timerRunning]);

  /* ================= AUTO START ================= */
  useEffect(() => {
    if (interviewInfo && attempts === 0) {
      startInterview();
    }
  }, [interviewInfo]);

  /* ================= FORMAT TIME ================= */
  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  /* ================= START INTERVIEW ================= */
  const startInterview = () => {
    if (attempts >= maxAttempts) {
      toast.error("Maximum interview attempts reached ❌");
      return;
    }

    setAttempts((prev) => prev + 1);
    setElapsedTime(0);
    setTimerRunning(true);

    const questions =
      interviewInfo?.interviewData?.questionList?.map(
        (q) => q.question
      ) || ["Tell me about yourself"];

    vapi.start({
      assistantId: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID,

      firstMessage: `Hello ${interviewInfo?.userName}.
Welcome to your interview for the role of ${interviewInfo?.interviewData?.jobPosition}.
I will begin with the first question now.`,

      metadata: {
        questions,
      },
    });
  };

  /* ================= STOP INTERVIEW ================= */
  const stopInterview = () => {
    if (interviewEnded) return;

    setInterviewEnded(true);
    setTimerRunning(false);
    vapi.stop();
    generateFeedback();
  };

  /* ================= VAPI EVENTS ================= */
  useEffect(() => {
    const onMessage = (msg) => {
      if (msg?.conversation) {
        setConversation(msg.conversation);
      }
    };

    const onCallStart = () => {
      toast.success("Interview started ✅");
    };

    const onCallEnd = () => {
      if (!interviewEnded) stopInterview();
    };

    vapi.on("message", onMessage);
    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);

    return () => {
      vapi.off("message", onMessage);
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
    };
  }, [interviewEnded]);

  /* ================= FEEDBACK ================= */
  const generateFeedback = async () => {
    try {
      setLoading(true);

      const res = await axios.post("/api/ai-feedback", {
        conversation,
      });

      let content = res?.data?.content || "";
      content = content.replace(/```json|```/g, "").trim();

      let feedback;
      try {
        feedback = JSON.parse(content);
      } catch {
        feedback = { raw: content };
      }

      await supabase.from("interview.feedback").insert([
        {
          userName: interviewInfo?.userName,
          userEmail: interviewInfo?.userEmail,
          interview_id,
          feedback,
          recommended: false,
        },
      ]);

      router.replace(`/interview/${interview_id}/completed`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save feedback ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="p-20 lg:px-48 xl:px-56">
      <h2 className="font-bold text-xl flex justify-between">
        AI Interview Session
        <span className="flex items-center gap-2">
          <Timer /> {formatTime(elapsedTime)}
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-5">
        <div className="bg-white h-[400px] rounded-lg border flex flex-col items-center justify-center">
          <Image
            src="/ai.jpg"
            alt="AI"
            width={60}
            height={60}
            className="rounded-full"
          />
          <h2 className="mt-2">AI Interviewer</h2>
        </div>

        <div className="bg-white h-[400px] rounded-lg border flex flex-col items-center justify-center">
          <h2 className="text-2xl bg-primary text-white p-4 rounded-full">
            {interviewInfo?.userName?.[0]}
          </h2>
          <h2 className="mt-2">{interviewInfo?.userName}</h2>
          <p className="text-sm text-gray-500">
            Attempt {attempts} of {maxAttempts}
          </p>
        </div>
      </div>

      <div className="flex justify-center gap-5 mt-7">
        <Mic className="h-12 w-12 p-3 bg-gray-500 text-white rounded-full" />
        {!loading ? (
          <Phone
            className="h-12 w-12 p-3 bg-red-500 text-white rounded-full cursor-pointer"
            onClick={stopInterview}
          />
        ) : (
          <Loader2Icon className="animate-spin" />
        )}
      </div>

      <p className="text-center text-sm text-gray-400 mt-5">
        {timerRunning ? "Interview in progress..." : "Interview ended"}
      </p>
    </div>
  );
}
