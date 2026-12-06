'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Mail, Send, MailCheck, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [sent, setSent] = useState(false);
  const [resent, setResent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setResent(false);
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-space-lg relative overflow-hidden bg-surface-container-lowest">
      <div className="absolute inset-0 pointer-events-none select-none flex items-center justify-center overflow-hidden">
        <Image
          src="/images/pup_8d804f59.jpg"
          alt="PUP Sta. Mesa campus aerial view"
          fill
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover opacity-[0.08]"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[540px] bg-surface-container-lowest rounded-xl border border-outline-variant/40 overflow-hidden shadow-[0_20px_50px_rgba(41,41,41,0.14),0_6px_16px_rgba(41,41,41,0.08)]"
      >
        {/* Maroon Glass Header Band */}
        <header className="maroon-glass-gradient text-on-primary p-space-lg flex items-center gap-space-md relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
            <Image
              src="/images/pup_5d78a928.jpg"
              alt="PUP Pylon obelisk"
              fill
              sizes="540px"
              referrerPolicy="no-referrer"
              className="object-cover object-center opacity-[0.10]"
            />
          </div>
          <Image
            src="/images/pup_694df2df.png"
            alt="PUP ODRS Logo"
            width={80}
            height={80}
            referrerPolicy="no-referrer"
            className="w-20 h-20 shrink-0 object-contain relative z-10"
          />
          <div className="relative z-10">
            <p className="font-label text-label-sm uppercase tracking-wider text-tertiary-fixed">
              PUP ODRS Account Recovery
            </p>
            <h1 className="font-headline text-headline-sm text-on-primary">
              Reset Your Password
            </h1>
          </div>
        </header>

        <div className="p-space-xl">
          {!sent ? (
            <div className="flex flex-col gap-space-lg">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Enter your registered PUP WebMail or personal email address. We
                will send a secure password reset link valid for 30 minutes.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
                <label className="flex flex-col gap-space-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Registered Email Address
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-[18px] h-[18px] absolute left-3 text-outline pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="juan.delacruz@iskolarngbayan.pup.edu.ph"
                      className="w-full h-11 pl-10 pr-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-space-xs">
                  <span className="font-label text-label-md text-on-surface">
                    PUP Student Number (Verification)
                  </span>
                  <input
                    type="text"
                    required
                    value={studentNumber}
                    onChange={(e) => setStudentNumber(e.target.value)}
                    placeholder="2022-04819-MN-0"
                    className="w-full h-11 px-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none tabular-nums"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-space-sm h-11 px-space-lg rounded-md maroon-glass-gradient text-on-primary border border-on-primary/15 hover:brightness-110 transition-all duration-150 cursor-pointer mt-space-xs shadow-[0_4px_12px_rgba(128,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.22)] active:translate-y-px"
                >
                  <Send className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="font-label text-label-lg">
                    Send Reset Link
                  </span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center gap-space-md py-space-sm">
              <div className="w-14 h-14 rounded-lg bg-success text-on-success flex items-center justify-center">
                <MailCheck className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Check Your Inbox
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-space-xs text-pretty">
                  We sent a password reset link to{' '}
                  <strong className="text-on-surface">
                    {email || 'juan.delacruz@iskolarngbayan.pup.edu.ph'}
                  </strong>
                  .
                </p>
              </div>
              <div className="w-full p-space-md rounded-lg bg-surface-container-low border border-outline-variant/40 text-left">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Didn&apos;t receive it? Check your spam folder or{' '}
                  <button
                    type="button"
                    disabled={resent}
                    onClick={() => setResent(true)}
                    className={`text-primary font-semibold underline underline-offset-4 ${
                      resent ? 'opacity-70 cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    {resent ? 'Reset link resent!' : 'resend email'}
                  </button>
                  .
                </p>
              </div>
            </div>
          )}

          {/* Back to Login */}
          <div className="mt-space-lg pt-space-md border-t border-outline-variant/40 flex items-center justify-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-space-xs font-label text-label-md text-primary hover:text-secondary cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Log In</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
