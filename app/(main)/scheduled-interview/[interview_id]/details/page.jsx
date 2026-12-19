"use client";

import React, { useEffect, useRef, useState } from "react";
import Vapi from "@vapi-ai/web";
import { Button } from "@/components/ui/button";

export default function Page() {
  const vapiRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(null);

  const startInterview = async () => {
    try {
      // ✅ Force mic permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);
      vapiRef.current = vapi;

      // ✅ Attach listeners FIRST
      vapi.on("call-start", () => {
        console.log("Interview started");
        setStarted(true);
      });

      vapi.on("call-end", (e) => {
        console.warn("Call ended:", e);
      });

      vapi.on("error", (e) => {
        console.error("Vapi error:", e);
        setError("Voice system error");
      });

      // ✅ MUST await
      await vapi.start({
        silenceTimeoutSeconds: 999999,

        model: {
          provider: "openai",
          model: "gpt-4o-mini",
          system: `
You are an AI interviewer.

Rules:
- Always ask questions by voice
- Ask one question at a time
- Wait for the user's answer
- If user is silent, repeat the question
- Never end the interview unless stopped
          `,
        },

        voice: {
          provider: "playht",
          voiceId: "jennifer",
        },

        // ✅ THIS is what triggers speech
        firstMessage:
          "Welcome to your interview. Please introduce yourself.",
      });
    } catch (err) {
      console.error(err);
      setError("Failed to start interview");
    }
  };

  const stopInterview = () => {
    if (vapiRef.current) {
      vapiRef.current.stop();
      vapiRef.current = null;
      setStarted(false);
    }
  };

  useEffect(() => {
    return () => {
      if (vapiRef.current) vapiRef.current.stop();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-6">
      <h1 className="text-xl font-bold">AI Interview Session</h1>

      {error && <p className="text-red-500">{error}</p>}

      {!started ? (
        <Button onClick={startInterview}>Start Interview</Button>
      ) : (
        <Button variant="destructive" onClick={stopInterview}>
          End Interview
        </Button>
      )}
    </div>
  );
}
