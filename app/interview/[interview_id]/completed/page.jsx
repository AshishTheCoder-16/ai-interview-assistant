"use client";
import React from "react";
import { CheckCircle } from "lucide-react";
import Image from "next/image";

function Completed() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-5">
      <CheckCircle className="text-green-500 w-20 h-20 mb-5" />
      <h1 className="text-3xl font-bold">Interview Complete!</h1>
      <p className="text-gray-600 mt-2 text-center">
        Thank you for participating in the AI-driven interview with AIcruiter.
      </p>

          <Image
            src="/complete.jpg" // put complete.jpg in your /public folder
            alt="Interview Completed"
            width={400}
            height={400}
            className="rounded-lg shadow-lg"
          />

      <div className="mt-10 p-6 bg-white shadow rounded-lg max-w-md text-center">
        <h2 className="text-lg font-semibold mb-2">What's Next?</h2>
        <p className="text-gray-600">
          The recruiter will review your interview responses and will contact you
          soon regarding the next steps.
        </p>
        <p className="text-sm text-gray-400 mt-3">
          ⏳ Response within 2–3 business days
        </p>
      </div>
    </div>
  );
}

export default Completed;
