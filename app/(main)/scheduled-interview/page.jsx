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
      // ✅ Prevent browser mic rejection
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);
      vapiRef.current = vapi;

      vapi.start({
        silenceTimeoutSeconds: 999999,

        model: {
          provider: "openai",
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `
You are an AI interviewer.

Rules:
- Never end the interview
- Never say goodbye
- Always ask the next question
- If user is silent, repeat the question
- Continue forever until manually stopped
              `,
            },
            {
              role: "assistant",
              content:
                "Welcome to your interview. Please introduce yourself.",
            },
          ],
        },

        voice: {
          provider: "playht",
          voiceId: "jennifer",
        },
      });

      vapi.on("call-start", () => {
        console.log("Interview started");
        setStarted(true);
      });

      vapi.on("call-end", (e) => {
        console.warn("Call ended by system:", e);
      });

      vapi.on("error", (e) => {
        console.error("Vapi error:", e);
        setError("Voice system error");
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
