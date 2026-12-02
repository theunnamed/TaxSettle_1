import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LogIn,
  Mail,
  Scale,
  ShieldAlert,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from '../lib/firebase';
import { LAST_LEGAL_VERIFICATION_DATE } from '../data/legalDatabase';
import { TaxSettleLogo } from './TaxSettleLogo';

interface HomePageProps {
  user: User | null;
  onStartGuestAssessment: () => void;
  onGoToDashboard: () => void;
  onStartAuthenticatedAssessment: () => void;
}

type AuthTab = 'signin' | 'register' | 'reset';

export const HomePage: React.FC<HomePageProps> = ({
  user,
  onStartGuestAssessment,
  onGoToDashboard,
  onStartAuthenticatedAssessment,
}) => {
  const [authTab, setAuthTab] = useState<AuthTab>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const mapFirebaseAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Ang Email/Password login ay hindi pa naka-enable sa Firebase Console. Gamitin muna ang "Magpatuloy gamit ang Google" o "Magpatuloy Bilang Bisita", o i-enable ang Email/Password provider sa Firebase Authentication settings.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Nakarehistro na ang email address na ito. Subukan ang Mag-sign In o i-reset ang password.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Mali ang email o password. Pakisuri at subukan muli.';
    }
    if (code === 'auth/weak-password') {
      return 'Ang password ay dapat may hindi bababa sa anim (6) na karakter.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Isinara ang Google sign-in window bago matapos. Subukan muli kung nais magpatuloy.';
    }
    return 'May naganap na error sa pag-access ng account. Pakisubukan muli.';
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onGoToDashboard();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleManualRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!fullName.trim()) {
      setErrorMsg('Ilagay ang iyong buong pangalan.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Ang password ay dapat hindi bababa sa 6 na karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Hindi tugma ang password at kumpirmasyon ng password.');
      return;
    }
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      onGoToDashboard();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onGoToDashboard();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg('Ilagay ang email address ng iyong account.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(
        'Naipadala na ang link para sa pag-reset ng password sa iyong email address. Suriin ang iyong inbox o spam folder.'
      );
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-white">
      {/* Hero & Account Access Section */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Branding + Intro to Compromise Settlement */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3.5">
                <TaxSettleLogo size={52} />
                <div>
                  <p className="text-xs font-medium tracking-wide text-slate-500">
                    Pang-edukasyong Gabay · Pilipinas
                  </p>
                  <h1 className="font-display text-4xl tracking-wide text-[#0B2D5B] sm:text-5xl">
                    TAXSETTLE
                  </h1>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xl font-bold text-[#B91C1C] sm:text-2xl">
                  “Unawain ang Iyong Opsyon. Ihanda ang Iyong mga Dokumento.”
                </p>
                <p className="max-w-2xl text-base leading-relaxed text-slate-700">
                  Isang gabay na tumutulong sa mga nagbabayad ng buwis na suriin ang kanilang
                  sitwasyon, unawain ang mga posibleng batayan ng BIR Compromise Settlement, at
                  ihanda ang mga kinakailangang dokumento.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={user ? onStartAuthenticatedAssessment : onStartGuestAssessment}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B2D5B] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#133C73] cursor-pointer min-h-[44px]"
                >
                  Simulan ang Pagsusuri
                  <ArrowRight className="h-4 w-4" />
                </button>
                {user && (
                  <button
                    type="button"
                    onClick={onGoToDashboard}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#0B2D5B] transition-colors hover:bg-slate-50 cursor-pointer min-h-[44px]"
                  >
                    Buksan ang Aking Dashboard
                  </button>
                )}
              </div>

              {/* Concise Overview of BIR Compromise Settlement */}
              <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Scale className="mt-1 h-5 w-5 shrink-0 text-[#0B2D5B]" />
                  <div>
                    <h2 className="font-display text-xl text-[#0B2D5B]">
                      Ano ang BIR Compromise Settlement?
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      Sa ilalim ng <strong>Section 204(A) ng National Internal Revenue Code (NIRC)</strong>{' '}
                      at <strong>Revenue Regulations (RR) No. 30-2002</strong>, ang Compromise Settlement
                      ay isang legal na remedyo kung saan ang mga kwalipikadong pananagutan sa buwis ay
                      maaaring bayaran sa halagang mas mababa kaysa sa kabuuang assessed liability,
                      alinsunod sa mga itinakdang kundisyon sa batas at pag-apruba ng Bureau of Internal
                      Revenue (BIR).
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm font-bold text-[#0B2D5B]">
                      1. Doubtful Validity of the Assessment
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Kapag may makatwirang batayan sa batas o katotohanan upang kuwestiyunin ang
                      pagiging wasto ng assessment (hal. arbitrary assessment, depektibong notice, o
                      maling pagkuwenta na may ebidensiya).
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm font-bold text-[#0B2D5B]">
                      2. Financial Incapacity to Pay
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Kapag may sapat na ebidensiya na nagpapakita na walang kakayahan ang nagbabayad ng
                      buwis na bayaran nang buo ang kaniyang pananagutan sa buwis (hal. negative net
                      worth, pagkabuwag, o malaking pagkalugi na pasok sa regulasyon).
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600">
                  Nagbibigay ang TaxSettle ng paunang pagsusuri, pagkalkula ng minimum na halaga, at
                  isang personalized na trifold documentary checklist para sa iyong paghahanda.
                </p>
              </div>
            </div>

            {/* Right Column: 4 Account Access Options */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                {user ? (
                  <div className="space-y-5">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0B2D5B] text-white font-semibold">
                        {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">Naka-sign In Bilang</p>
                        <p className="truncate text-base font-bold text-slate-900">
                          {user.displayName || 'Nakarehistrong Aplikante'}
                        </p>
                        <p className="truncate text-xs text-slate-600">{user.email}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={onStartAuthenticatedAssessment}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#133C73] cursor-pointer min-h-[44px]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Simulan ang Bagong Pagsusuri
                      </button>
                      <button
                        type="button"
                        onClick={onGoToDashboard}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer min-h-[44px]"
                      >
                        <UserCheck className="h-4 w-4" />
                        Pumunta sa Dashboard at Kasaysayan
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl text-[#0B2D5B]">Pag-access sa Account</h2>
                      <p className="mt-1 text-xs text-slate-600">
                        Pumili kung paano mo nais gamitin ang TaxSettle. Ang mga nakarehistrong user ay
                        maaaring mag-save at bumalik sa mga nakaraang pagsusuri.
                      </p>
                    </div>

                    {/* Option 3: Continue with Google */}
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleGoogleSignIn}
                      className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 cursor-pointer min-h-[44px]"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      Magpatuloy gamit ang Google
                    </button>

                    {/* Segmented tabs for Manual Sign In / Register / Password Recovery */}
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('signin');
                          setErrorMsg(null);
                          setInfoMsg(null);
                        }}
                        className={`rounded-md px-2 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          authTab === 'signin'
                            ? 'bg-white text-[#0B2D5B] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Mag-sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('register');
                          setErrorMsg(null);
                          setInfoMsg(null);
                        }}
                        className={`rounded-md px-2 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          authTab === 'register'
                            ? 'bg-white text-[#0B2D5B] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Gumawa ng Account
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('reset');
                          setErrorMsg(null);
                          setInfoMsg(null);
                        }}
                        className={`rounded-md px-2 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          authTab === 'reset'
                            ? 'bg-white text-[#0B2D5B] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        I-reset Password
                      </button>
                    </div>

                    {errorMsg && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                      >
                        {errorMsg}
                      </div>
                    )}

                    {infoMsg && (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                        {infoMsg}
                      </div>
                    )}

                    {authTab === 'signin' && (
                      <form onSubmit={handleEmailSignIn} className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700" htmlFor="signin-email">
                            Email Address
                          </label>
                          <input
                            id="signin-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="pangalan@halimbawa.com"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700" htmlFor="signin-password">
                            Password
                          </label>
                          <input
                            id="signin-password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#133C73] disabled:opacity-60 cursor-pointer min-h-[44px]"
                        >
                          <LogIn className="h-4 w-4" />
                          {loading ? 'Nag-sa-sign in...' : 'Mag-sign In'}
                        </button>
                      </form>
                    )}

                    {authTab === 'register' && (
                      <form onSubmit={handleManualRegister} className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-name">
                            Buong Pangalan ng Aplikante
                          </label>
                          <input
                            id="reg-name"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Juan Dela Cruz"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-email">
                            Email Address
                          </label>
                          <input
                            id="reg-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="juan@negosyo.ph"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-pass">
                              Password
                            </label>
                            <input
                              id="reg-pass"
                              type="password"
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Min. 6 karakter"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-pass2">
                              Kumpirmahin
                            </label>
                            <input
                              id="reg-pass2"
                              type="password"
                              required
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Ulitin ang password"
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#133C73] disabled:opacity-60 cursor-pointer min-h-[44px]"
                        >
                          <UserPlus className="h-4 w-4" />
                          {loading ? 'Gumagawa ng account...' : 'Gumawa ng Account'}
                        </button>
                      </form>
                    )}

                    {authTab === 'reset' && (
                      <form onSubmit={handlePasswordReset} className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700" htmlFor="reset-email">
                            Email Address para sa Pagbawi ng Password
                          </label>
                          <input
                            id="reset-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="pangalan@halimbawa.com"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0B2D5B] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B2D5B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#133C73] disabled:opacity-60 cursor-pointer min-h-[44px]"
                        >
                          <KeyRound className="h-4 w-4" />
                          {loading ? 'Nagpapadala...' : 'Ipadala ang Password Reset Link'}
                        </button>
                      </form>
                    )}

                    {/* Option 4: Continue as Guest */}
                    <div className="border-t border-slate-200 pt-4">
                      <button
                        type="button"
                        onClick={onStartGuestAssessment}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#CA8A04] bg-amber-50/70 px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-100 cursor-pointer min-h-[44px]"
                      >
                        <Mail className="h-4 w-4 text-[#CA8A04]" />
                        Magpatuloy Bilang Bisita (Walang Account)
                      </button>
                      <p className="mt-2 text-center text-[11px] text-slate-500">
                        Bilang bisita, magagawa mo ang buong pagsusuri at mada-download ang PDF checklist
                        bago ka umalis sa website.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Update Notice & Mandatory Educational Disclaimer */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <span>
            <strong className="text-slate-800">Huling Beripikasyon ng Legal na Sanggunian:</strong>{' '}
            {LAST_LEGAL_VERIFICATION_DATE}
          </span>
          <span>NIRC Sec. 204(A) · RR No. 30-2002 · RR No. 9-2013 · RR No. 8-2004</span>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/60 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" />
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-wide text-[#B91C1C]">
                PAUNAWA AT PANG-EDUKASYONG DISCLAIMER
              </p>
              <p className="text-sm leading-relaxed text-slate-800">
                “Ang TaxSettle ay isang pang-edukasyong proyekto at hindi opisyal na aplikasyon ng
                Bureau of Internal Revenue. Ang mga resulta nito ay paunang pagsusuri lamang at hindi
                katumbas ng opisyal na desisyon, pagtanggap, o pag-apruba ng BIR. Maaaring magbago ang
                mga patakaran at dokumentong hinihingi. Tiyaking beripikahin ang mga ito sa kinauukulang
                tanggapan ng BIR bago magsumite.”
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
