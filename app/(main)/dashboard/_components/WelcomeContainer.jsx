"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/services/supabaseClient";
import Image from "next/image";

function WelcomeContainer() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) setUser(session.user);
    };

    fetchUser();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) setUser(session.user);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <div className='bg-white p-5 rounded-xl flex justify-between items-center'>
      <div>
        <h2 className='text-lg font-bold'>
          Welcome {user?.user_metadata?.full_name || user?.email}
        </h2>
        <h2 className='text-gray-500'>AI-Driven Interviews, Hassel-Free Hiring</h2>
      </div>

      {user && user?.user_metadata?.avatar_url && (
        <img
  src={user.user_metadata.avatar_url}
  alt='userAvatar'
  width={40}
  height={40}
  className='rounded-full'
/>

      )}
    </div>
  );
}

export default WelcomeContainer;
