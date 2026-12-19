"use client";
import { Button } from '@/components/ui/button';
import { supabase } from '@/services/supabaseClient';
import Image from 'next/image';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

function Login() {
  const router = useRouter();

  // Redirect if user is already logged in
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        router.push('/dashboard'); // redirect to dashboard
      }
    };
    checkUser();
  }, []);

  /**
   * Used to sign in with Google
   **/
  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`, // redirect after login
        queryParams: {
          prompt: 'select_account' // forces the account chooser
        }
      }
    });

    if (error) {
      console.error('Error', error.message);
    }
  };

  return (
    <div className='flex flex-col items-center justify-center h-screen'>
      <div className='flex flex-col items-center border rounded-2xl p-8'>
        <Image src={'/logo.png'} alt='logo' 
          width={250} 
          height={60}
          className='w-[180px]'
        />
        <div className='flex items-center flex-col'>
          <Image src={'/login.png'} alt='login'
            width={600}
            height={400}
            className='w-[400px] h-[250px] rounded-2xl'
          />
          <h2 className='text-2xl font-bold text-center mt-5'>Welcome To Ai Powered Interview</h2>
          <p className='text-gray-500 text-center'>Sign In With Google Authentication</p>
          <Button className='mt-7 w-full' onClick={signInWithGoogle}>
            Login With Google
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Login;
