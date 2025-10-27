'use client'

import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'
import { motion } from 'framer-motion'

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-[#0f172a] via-[#1e293b] to-[#0f172a] p-4">
      <motion.div
        className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-xl p-8 w-full max-w-sm text-center space-y-6"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-white text-2xl font-semibold">Welcome Back</h1>
        <p className="text-slate-300 text-sm">
          Please sign in to continue your journey.
        </p>

        <SignedOut>
          <div className="space-y-4">
            <SignInButton mode="modal">
              <button className="w-full py-2 px-4 rounded-md bg-white text-black font-medium hover:bg-gray-200 transition">
                Sign In
              </button>
            </SignInButton>

            <SignUpButton mode="modal">
              <button className="w-full py-2 px-4 rounded-md border border-white text-white hover:bg-white hover:text-black transition">
                Create Account
              </button>
            </SignUpButton>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="flex flex-col items-center gap-4">
            <p className="text-white">You’re already signed in.</p>
            <UserButton />
          </div>
        </SignedIn>
      </motion.div>
    </div>
  )
}
