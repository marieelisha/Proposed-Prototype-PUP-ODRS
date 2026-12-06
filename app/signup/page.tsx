'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  IdCard,
  GraduationCap,
  Scale,
  ShieldCheck,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Check,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { PUP_CAMPUSES, RequesterCategory } from '@/lib/odrs-data';
import { useOdrs } from '@/lib/odrs-context';

const ROLE_META: Record<
  RequesterCategory,
  {
    heading: string;
    sub: string;
    label: string;
    placeholder: string;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  student: {
    heading: 'Student Registration Details',
    sub: 'Ensure all fields match your official PUP SIS / Registrar record.',
    label: 'PUP Student Number',
    placeholder: '2022-04819-MN-0',
    title: 'Enrolled Student',
    desc: 'Active student with official WebMail & Student Number.',
    icon: IdCard,
  },
  alumni: {
    heading: 'Alumni & Former Student Registration',
    sub: 'Provide your last recorded Student Number or Graduation Year.',
    label: 'Student Number / Grad Year',
    placeholder: '2018-01942-MN-0 (Batch 2022)',
    title: 'Alumni & Former Student',
    desc: 'Graduates and former attendees with archival records.',
    icon: GraduationCap,
  },
  rep: {
    heading: 'Authorized Representative Registration',
    sub: 'You will be asked to upload a signed SPA and valid IDs per request.',
    label: 'Student Number Being Represented',
    placeholder: '2020-03110-MN-0',
    title: 'Authorized Representative',
    desc: 'Third-party requester with signed SPA & valid IDs.',
    icon: Scale,
  },
};

export default function SignUpPage() {
  const router = useRouter();
  const { signup } = useOdrs();

  const [role, setRole] = useState<RequesterCategory>('student');
  const [studentNumber, setStudentNumber] = useState('');
  const [campus, setCampus] = useState<string>(PUP_CAMPUSES[0]);
  const [campusOpen, setCampusOpen] = useState(false);
  const [legalName, setLegalName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setCampusOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const activeMeta = ROLE_META[role];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setFormError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Password and Confirm Password do not match.');
      return;
    }
    if (!consent) {
      setFormError('Please certify the Data Privacy Act of 2012 notice.');
      return;
    }

    setFormError(null);
    signup({
      role,
      studentNumber,
      campus,
      legalName,
      email,
      mobile,
      password,
    });
    setSuccess(true);
    setTimeout(() => {
      router.push('/');
    }, 900);
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-space-lg relative overflow-hidden bg-surface-container-lowest">
      {/* Subtle institutional watermark */}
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
        className="relative z-10 w-full max-w-[1040px] bg-surface-container-lowest rounded-xl border border-outline-variant/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_20px_50px_rgba(41,41,41,0.14),0_6px_16px_rgba(41,41,41,0.08)]"
      >
        {/* Left Institutional Maroon Glass Panel */}
        <aside className="lg:col-span-5 maroon-glass-gradient text-on-primary p-space-xl flex flex-col justify-between gap-space-lg relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
            <Image
              src="/images/pup_5d78a928.jpg"
              alt="PUP Pylon obelisk"
              fill
              sizes="(max-width: 1024px) 100vw, 420px"
              referrerPolicy="no-referrer"
              className="object-cover object-center opacity-[0.10]"
            />
          </div>

          <div className="relative z-10 flex flex-col gap-space-md">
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
                Create Your ODRS Account
              </h1>
              <p className="font-body text-body-md text-on-primary/85 mt-space-sm text-pretty">
                Register to request official transcripts, certifications,
                diplomas, and academic records online.
              </p>
            </div>

            {/* Interactive Eligibility Track Selector */}
            <div className="mt-space-sm flex flex-col gap-space-sm">
              <span className="font-label text-label-md uppercase tracking-wider text-tertiary-fixed">
                Select Requester Category
              </span>

              {(['student', 'alumni', 'rep'] as RequesterCategory[]).map(
                (key) => {
                  const meta = ROLE_META[key];
                  const Icon = meta.icon;
                  const active = role === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRole(key)}
                      className={`w-full text-left p-space-md rounded-lg border transition-colors duration-150 flex items-start gap-space-sm cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.12)] ${
                        active
                          ? 'bg-[#660000] border-tertiary-fixed/60'
                          : 'bg-[#730000] border-on-primary/15 hover:bg-[#6B0000]'
                      }`}
                    >
                      <Icon
                        className="w-5 h-5 text-on-primary mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-label text-label-lg text-on-primary">
                          {meta.title}
                        </p>
                        <p className="font-body text-body-sm text-on-primary/80">
                          {meta.desc}
                        </p>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="relative z-10 pt-space-md border-t border-on-primary/15 flex items-center gap-space-sm">
            <ShieldCheck
              className="w-4 h-4 text-tertiary-fixed shrink-0"
              aria-hidden="true"
            />
            <p className="font-body text-body-sm text-on-primary/80">
              Office of the University Registrar • Sta. Mesa, Manila
            </p>
          </div>
        </aside>

        {/* Right Registration Form */}
        <section className="lg:col-span-7 p-space-xl flex flex-col justify-between gap-space-lg">
          <div>
            <div className="flex items-center justify-between gap-space-md mb-space-lg">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {activeMeta.heading}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {activeMeta.sub}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-space-md"
            >
              {/* Student Number */}
              <label className="flex flex-col gap-space-xs">
                <span className="font-label text-label-md text-on-surface">
                  {activeMeta.label}
                </span>
                <input
                  type="text"
                  required
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  placeholder={activeMeta.placeholder}
                  className="w-full h-11 px-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none tabular-nums"
                />
              </label>

              {/* Campus (Custom Interactive Dropdown matching Sign_Up__Campus_Dropdown) */}
              <div className="flex flex-col gap-space-xs relative" ref={dropdownRef}>
                <span className="font-label text-label-md text-on-surface">
                  PUP Campus / Branch
                </span>
                <button
                  type="button"
                  aria-expanded={campusOpen}
                  aria-haspopup="listbox"
                  onClick={() => setCampusOpen((o) => !o)}
                  className={`w-full h-11 px-space-md rounded-md bg-surface-container-lowest text-body-md text-on-surface flex items-center justify-between gap-space-sm text-left cursor-pointer transition-colors ${
                    campusOpen
                      ? 'border border-primary ring-2 ring-primary/20'
                      : 'border border-outline-variant hover:border-primary/60'
                  }`}
                >
                  <span className="truncate">{campus}</span>
                  {campusOpen ? (
                    <ChevronUp
                      className="w-[18px] h-[18px] text-primary shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="w-[18px] h-[18px] text-outline shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {campusOpen && (
                  <ul
                    role="listbox"
                    aria-label="PUP Campus / Branch"
                    className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface-container-lowest border border-outline-variant/60 rounded-lg py-1.5 flex flex-col shadow-lg"
                  >
                    {PUP_CAMPUSES.map((item) => {
                      const selected = campus === item;
                      return (
                        <li
                          key={item}
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            setCampus(item);
                            setCampusOpen(false);
                          }}
                          className={`px-space-md py-2.5 flex items-center justify-between gap-space-sm cursor-pointer transition-colors ${
                            selected
                              ? 'bg-primary-fixed/35 text-primary font-label text-label-md'
                              : 'text-body-md text-on-surface hover:bg-surface-container-low'
                          }`}
                        >
                          <span>{item}</span>
                          {selected && (
                            <Check
                              className="w-4 h-4 text-primary shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Full Legal Name */}
              <label className="flex flex-col gap-space-xs md:col-span-2">
                <span className="font-label text-label-md text-on-surface">
                  Full Legal Name (Last, First, Middle)
                </span>
                <input
                  type="text"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Dela Cruz, Juan Santos"
                  className="w-full h-11 px-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </label>

              {/* Email */}
              <label className="flex flex-col gap-space-xs">
                <span className="font-label text-label-md text-on-surface">
                  PUP WebMail / Active Email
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

              {/* Mobile */}
              <label className="flex flex-col gap-space-xs">
                <span className="font-label text-label-md text-on-surface">
                  Mobile Number
                </span>
                <div className="relative flex items-center">
                  <Phone
                    className="w-[18px] h-[18px] absolute left-3 text-outline pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="0917 842 1930"
                    className="w-full h-11 pl-10 pr-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none tabular-nums"
                  />
                </div>
              </label>

              {/* Password */}
              <label className="flex flex-col gap-space-xs">
                <span className="font-label text-label-md text-on-surface">
                  Create Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Minimum 8 characters"
                    className="w-full h-11 pl-space-md pr-10 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2.5 text-outline hover:text-primary p-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              {/* Confirm Password */}
              <label className="flex flex-col gap-space-xs">
                <span className="font-label text-label-md text-on-surface">
                  Confirm Password
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Re-enter password"
                  className="w-full h-11 px-space-md rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </label>

              {/* Data Privacy Notice */}
              <div className="md:col-span-2 p-space-md rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-start gap-space-sm">
                <input
                  id="consent-check"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (formError) setFormError(null);
                  }}
                  required
                  className="mt-0.5 rounded border-outline text-primary focus:ring-primary cursor-pointer"
                />
                <label
                  htmlFor="consent-check"
                  className="font-body text-body-sm text-on-surface-variant cursor-pointer"
                >
                  I certify that the information provided matches my official PUP
                  Registrar records and consent to processing under the Data
                  Privacy Act of 2012.
                </label>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="md:col-span-2 p-space-sm rounded-md bg-error-container text-on-error-container border border-error/30 flex items-center gap-space-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">{formError}</span>
                </div>
              )}

              {success && (
                <div className="md:col-span-2 p-space-md rounded-lg bg-success-container text-on-success-container flex items-center gap-space-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">
                    Account verified! Redirecting to your ODRS Portal...
                  </span>
                </div>
              )}

              {/* Submit Button */}
              <div className="md:col-span-2 pt-space-xs flex flex-col sm:flex-row items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-xs">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Already have an account?
                  </span>
                  <Link
                    href="/login"
                    className="font-label text-label-md text-primary hover:text-secondary underline underline-offset-4 cursor-pointer"
                  >
                    Log In
                  </Link>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-space-sm h-11 px-space-xl rounded-md maroon-glass-gradient text-on-primary border border-on-primary/15 hover:brightness-110 transition-all duration-150 cursor-pointer shadow-[0_4px_12px_rgba(128,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.22)] active:translate-y-px whitespace-nowrap"
                >
                  <span className="font-label text-label-lg">
                    Create ODRS Account
                  </span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </section>
      </motion.div>
    </main>
  );
}
