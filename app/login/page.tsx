'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Clock,
  Headset,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import { useOdrs } from '@/lib/odrs-context';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useOdrs();

  const [identifier, setIdentifier] = useState('2022-04819-MN-0');
  const [password, setPassword] = useState('pup2026wrong');
  const [showPassword, setShowPassword] = useState(true);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    'Invalid student number or password. Please check your credentials and try again.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(identifier, password);
    if (!res.ok) {
      setErrorMsg(
        res.error ||
          'Invalid student number or password. Please check your credentials and try again.'
      );
      return;
    }
    setErrorMsg(null);
    router.push('/');
  };

  const handleUseDemo = () => {
    setIdentifier('2022-04819-MN-0');
    setPassword('pup2026iskolar');
    setShowPassword(false);
    setErrorMsg(null);
    const res = login('2022-04819-MN-0', 'pup2026iskolar');
    if (res.ok) {
      router.push('/');
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-space-lg relative overflow-hidden bg-surface-container-lowest">
      {/* Subtle institutional campus backdrop */}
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
        className="relative z-10 w-full max-w-[960px] bg-surface-container-lowest rounded-xl border border-outline-variant/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_20px_50px_rgba(41,41,41,0.14),0_6px_16px_rgba(41,41,41,0.08)]"
      >
        {/* Left Maroon Glass Brand Panel */}
        <aside className="lg:col-span-5 maroon-glass-gradient text-on-primary p-space-xl flex flex-col justify-between gap-space-xl relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
            <Image
              src="/images/pup_5d78a928.jpg"
              alt="PUP Pylon obelisk"
              fill
              sizes="(max-width: 1024px) 100vw, 400px"
              referrerPolicy="no-referrer"
              className="object-cover object-center opacity-[0.10]"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-space-lg">
            <div className="flex items-center gap-space-md">
              <Image
                src="/images/pup_694df2df.png"
                alt="PUP ODRS Logo"
                width={96}
                height={96}
                referrerPolicy="no-referrer"
                className="w-24 h-24 shrink-0 object-contain"
              />
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-tertiary-fixed">
                  Polytechnic University of the Philippines
                </p>
                <h2 className="font-headline text-headline-sm text-on-primary">
                  PUP ODRS Portal
                </h2>
              </div>
            </div>

            <div className="mt-space-sm">
              <h1 className="font-headline text-headline-lg text-on-primary text-balance">
                Welcome Back, Iskolar
              </h1>
              <p className="font-body text-body-md text-on-primary/85 mt-space-sm text-pretty">
                Sign in to track your document requests, upload registrar
                requirements, and download claim stubs.
              </p>
            </div>

            <div className="p-space-md rounded-lg bg-[#6B0000] border border-on-primary/15 flex flex-col gap-space-xs shadow-[0_4px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.12)]">
              <div className="flex items-center gap-space-xs text-tertiary-fixed">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md">
                  Registrar Processing Hours
                </span>
              </div>
              <p className="font-body text-body-sm text-on-primary/85">
                Monday to Friday, 8:00 AM - 5:00 PM (PST). Online requests are
                queued 24/7.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-space-md border-t border-on-primary/15 flex items-center gap-space-sm">
            <Headset
              className="w-4 h-4 text-tertiary-fixed shrink-0"
              aria-hidden="true"
            />
            <p className="font-body text-body-sm text-on-primary/80">
              Helpdesk: registrar.odrs@pup.edu.ph
            </p>
          </div>
        </aside>

        {/* Right Login Form */}
        <section className="lg:col-span-7 p-space-xl flex flex-col justify-center">
          <div className="max-w-[440px] w-full mx-auto flex flex-col gap-space-lg">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Sign In to Your Account
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-space-xs">
                Enter your PUP Student Number or WebMail credentials.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
              <label className="flex flex-col gap-space-xs">
                <span className="font-label text-label-md text-on-surface">
                  Student Number or PUP WebMail
                </span>
                <div className="relative flex items-center">
                  <User
                    className="w-[18px] h-[18px] absolute left-3 text-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="2022-04819-MN-0"
                    className="w-full h-11 pl-10 pr-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none tabular-nums"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface">
                    Password
                  </span>
                  <Link
                    href="/forgot-password"
                    className="font-label text-label-sm text-primary hover:text-secondary underline underline-offset-4 cursor-pointer"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative flex items-center">
                  <Lock
                    className={`w-[18px] h-[18px] absolute left-3 pointer-events-none ${
                      errorMsg ? 'text-error' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Enter your password"
                    className={`w-full h-11 pl-10 pr-10 rounded-md bg-surface-container-lowest text-body-md text-on-surface placeholder:text-outline focus:outline-none ${
                      errorMsg
                        ? 'border-2 border-error focus:border-error focus:ring-2 focus:ring-error/20'
                        : 'border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2.5 text-on-surface-variant hover:text-primary p-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between gap-space-sm">
                <label className="inline-flex items-center gap-space-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary cursor-pointer"
                  />
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Keep me signed in
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleUseDemo}
                  className="font-label text-label-sm text-primary hover:text-secondary underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Use Demo Account
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-space-sm rounded-md bg-error-container text-on-error-container border border-error/30 flex items-start gap-space-xs"
                >
                  <AlertCircle
                    className="w-4 h-4 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-body text-body-sm">{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-space-sm h-11 px-space-lg rounded-md maroon-glass-gradient text-on-primary border border-on-primary/15 hover:brightness-110 transition-all duration-150 cursor-pointer mt-space-xs shadow-[0_4px_12px_rgba(128,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.22)] active:translate-y-px"
              >
                <span className="font-label text-label-lg">Sign In to ODRS</span>
                <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </form>

            <div className="pt-space-md border-t border-outline-variant/40 flex flex-col gap-space-xs items-center text-center">
              <div className="flex items-center justify-center gap-space-xs">
                <span className="font-body text-body-sm text-on-surface-variant">
                  New to PUP ODRS?
                </span>
                <Link
                  href="/signup"
                  className="font-label text-label-md text-primary hover:text-secondary underline underline-offset-4 cursor-pointer"
                >
                  Create an Account
                </Link>
              </div>
              <p className="font-body text-body-sm text-outline tabular-nums">
                Demo credentials: 2022-04819-MN-0 / pup2026iskolar
              </p>
            </div>
          </div>
        </section>
      </motion.div>
    </main>
  );
}
