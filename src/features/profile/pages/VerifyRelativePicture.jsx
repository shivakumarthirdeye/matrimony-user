import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Amplify } from 'aws-amplify';
import { FaceLivenessDetector } from '@aws-amplify/ui-react-liveness';
import { ThemeProvider } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { AlertCircle, BadgeCheck, Camera, CameraOff, CheckCircle, Fingerprint, Loader2, Smartphone } from 'lucide-react';
import {
  validateShareToken,
  startSharedFaceLivenessSession,
  getSharedFaceLivenessResult,
  verifySharedSelfiePhoto,
  requestSharedAadhaarOtp,
  confirmSharedAadhaarOtp,
} from '../profileService.js';
import SelfieCamera from '../components/SelfieCamera.jsx';
import { getSelfieVerificationError } from '../selfieVerificationErrors.js';

Amplify.configure({
  Auth: {
    Cognito: {
      identityPoolId: import.meta.env.VITE_AWS_IDENTITY_POOL_ID,
      allowGuestAccess: true,
    },
  },
});

const digitsOnly = (value = '') => String(value).replace(/\D/g, '');
const formatAadhaarNumber = (value = '') => digitsOnly(value).slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ');

const StatusBadge = ({ verified }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
    {verified ? 'Verified' : 'Pending'}
  </span>
);

const VerifyRelativePicture = () => {
  const { token } = useParams();
  const sessionStartedRef = useRef(false);
  const submittingRef = useRef(false);

  const [linkStatus, setLinkStatus] = useState('validating'); // validating | ready | invalid
  const [linkError, setLinkError] = useState('');
  const [photoVerified, setPhotoVerified] = useState(false);
  const [aadhaarVerified, setAadhaarVerified] = useState(false);
  const [hasProfilePhoto, setHasProfilePhoto] = useState(true);
  // "live" = AWS live check (default), "selfie" = selfie check (testers until approved)
  const [faceProvider, setFaceProvider] = useState('live');

  const [activeFlow, setActiveFlow] = useState(null); // null | 'photo' | 'aadhaar'

  // photo flow state
  const [photoStatus, setPhotoStatus] = useState('idle'); // idle | scanning | completed | failed
  const [photoError, setPhotoError] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [similarity, setSimilarity] = useState(null);
  const [photoErrorAction, setPhotoErrorAction] = useState('retry');
  const [cameraKey, setCameraKey] = useState(0);

  // aadhaar flow state
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [aadhaarStep, setAadhaarStep] = useState('enter-number'); // enter-number | enter-otp | success
  const [aadhaarLoading, setAadhaarLoading] = useState(false);
  const [aadhaarError, setAadhaarError] = useState('');
  const [aadhaarPrefilled, setAadhaarPrefilled] = useState(false);
  const [savedAadhaarNumber, setSavedAadhaarNumber] = useState('');
  const [editingAadhaar, setEditingAadhaar] = useState(false);

  const checkLink = useCallback(async () => {
    try {
      setLinkStatus('validating');
      const validation = await validateShareToken(token);
      setPhotoVerified(Boolean(validation.photoVerified));
      setAadhaarVerified(Boolean(validation.aadhaarVerified));
      setHasProfilePhoto(Boolean(validation.hasProfilePhoto));
      setFaceProvider(validation.faceProvider === 'selfie' ? 'selfie' : 'live');

      const savedAadhaar = digitsOnly(validation.aadhaarNumber || '');
      if (savedAadhaar.length === 12) {
        setAadhaarNumber(formatAadhaarNumber(savedAadhaar));
        setSavedAadhaarNumber(formatAadhaarNumber(savedAadhaar));
        setAadhaarPrefilled(true);
        setEditingAadhaar(false);
      }
      setLinkStatus('ready');
    } catch (error) {
      setLinkStatus('invalid');
      setLinkError(error?.message || 'This verification link is invalid or has expired.');
    }
  }, [token]);

  useEffect(() => {
    checkLink();
  }, [checkLink]);

  const startPhotoFlow = useCallback(async () => {
    try {
      setPhotoStatus('scanning');
      setPhotoError('');
      const session = await startSharedFaceLivenessSession(token);
      setSessionId(session.sessionId);
    } catch (error) {
      setPhotoStatus('failed');
      setPhotoError(error?.message || 'Could not start face verification.');
    }
  }, [token]);

  useEffect(() => {
    if (activeFlow !== 'photo' || faceProvider !== 'live') return;
    if (sessionStartedRef.current) return;
    sessionStartedRef.current = true;
    startPhotoFlow();
  }, [activeFlow, faceProvider, startPhotoFlow]);

  // Surepass: the relative takes a selfie of the member; the server checks
  // liveness and matches it with the member's profile photo.
  const handleSharedSelfie = async (selfieBlob) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setPhotoStatus('verifying');
    setPhotoError('');
    try {
      const result = await verifySharedSelfiePhoto(token, selfieBlob);
      setSimilarity(result?.similarity || null);
      if (result?.matched) {
        setPhotoStatus('completed');
        setPhotoVerified(true);
      } else {
        setPhotoStatus('failed');
        setPhotoErrorAction('retry');
        setPhotoError('The selfie did not match the profile picture. Make sure the face is clearly visible and try again.');
      }
    } catch (error) {
      const info = getSelfieVerificationError(error);
      setPhotoStatus('failed');
      setPhotoErrorAction(info.action);
      setPhotoError(info.message);
    } finally {
      submittingRef.current = false;
    }
  };

  const handleAnalysisComplete = async () => {
    try {
      const result = await getSharedFaceLivenessResult(token, sessionId);
      setSimilarity(result?.similarity || null);
      if (result?.matched) {
        setPhotoStatus('completed');
        setPhotoVerified(true);
      } else {
        setPhotoStatus('failed');
        setPhotoError('The live face did not match the profile picture.');
      }
    } catch (error) {
      setPhotoStatus('failed');
      setPhotoError(error?.message || 'Verification could not be completed.');
    }
  };

  const handleLivenessError = () => {
    setPhotoStatus('failed');
    setPhotoError('The verification session encountered an error. Please try again.');
  };

  const retryPhoto = () => {
    sessionStartedRef.current = false;
    setPhotoError('');
    setPhotoErrorAction('retry');
    setCameraKey((key) => key + 1);
    setPhotoStatus('idle');
    setActiveFlow('photo');
  };

  const submitAadhaarNumber = async (event) => {
    event.preventDefault();
    const normalizedAadhaar = digitsOnly(aadhaarNumber);
    const normalizedMobile = digitsOnly(mobileNumber);
    if (normalizedAadhaar.length !== 12) {
      setAadhaarError('Enter a valid 12-digit Aadhaar number.');
      return;
    }
    if (normalizedMobile.length < 10) {
      setAadhaarError('Enter the mobile number linked with Aadhaar.');
      return;
    }
    try {
      setAadhaarLoading(true);
      setAadhaarError('');
      await requestSharedAadhaarOtp(token, normalizedAadhaar, normalizedMobile);
      setAadhaarStep('enter-otp');
    } catch (error) {
      setAadhaarError(error?.message || 'Could not send OTP.');
    } finally {
      setAadhaarLoading(false);
    }
  };

  const submitOtp = async (event) => {
    event.preventDefault();
    if (digitsOnly(otp).length < 4) {
      setAadhaarError('Enter the OTP sent to the linked mobile number.');
      return;
    }
    try {
      setAadhaarLoading(true);
      setAadhaarError('');
      await confirmSharedAadhaarOtp(token, digitsOnly(otp));
      setAadhaarStep('success');
      setAadhaarVerified(true);
    } catch (error) {
      setAadhaarError(error?.message || 'Aadhaar verification failed.');
    } finally {
      setAadhaarLoading(false);
    }
  };

  if (linkStatus === 'validating') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f8fb] px-4 text-center">
        <div>
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#d9043d]" />
          <p className="mt-4 text-sm font-semibold text-gray-600">Checking verification link...</p>
        </div>
      </div>
    );
  }

  if (linkStatus === 'invalid') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f8fb] px-4 text-center">
        <div className="max-w-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 text-xl font-black text-gray-950">Link unavailable</h1>
          <p className="mt-2 text-sm font-semibold text-gray-600">{linkError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-10 sm:px-6 lg:px-8">
      <main className="mx-auto max-w-lg">
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <header className="border-b border-gray-100 px-6 py-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d9043d]">Account Verification</p>
            <h1 className="mt-2 text-2xl font-black text-gray-950">Complete your verification</h1>
          </header>

          {activeFlow === null && (
            <div className="space-y-3 px-6 py-5">
              <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-rose-50 text-[#d9043d]">
                    {photoVerified ? <BadgeCheck size={20} /> : <Camera size={20} />}
                  </span>
                  <div>
                    <p className="font-bold text-gray-950">Profile photo</p>
                    <p className="mt-1 text-xs font-medium text-gray-500">Live selfie match</p>
                  </div>
                </div>
                <StatusBadge verified={photoVerified} />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-sky-50 text-sky-700">
                    {aadhaarVerified ? <BadgeCheck size={20} /> : <Fingerprint size={20} />}
                  </span>
                  <div>
                    <p className="font-bold text-gray-950">Aadhaar number</p>
                    <p className="mt-1 text-xs font-medium text-gray-500">Identity check</p>
                  </div>
                </div>
                <StatusBadge verified={aadhaarVerified} />
              </div>

              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={retryPhoto}
                  disabled={photoVerified || !hasProfilePhoto}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] px-4 text-sm font-bold text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <Camera size={17} />
                  {photoVerified ? 'Photo Verified' : 'Verify Photo'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFlow('aadhaar')}
                  disabled={aadhaarVerified}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 text-sm font-bold text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                >
                  <Fingerprint size={17} />
                  {aadhaarVerified ? 'Aadhaar Verified' : 'Verify Aadhaar'}
                </button>
              </div>
              {!hasProfilePhoto ? (
                <p className="flex items-center gap-2 text-xs font-semibold text-amber-600">
                  <CameraOff size={14} /> No profile photo uploaded to verify against.
                </p>
              ) : null}
            </div>
          )}

          {activeFlow === 'photo' && (
            <div className="p-6">
              {faceProvider === 'selfie' && photoStatus === 'idle' && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveFlow(null)}
                    className="mb-4 cursor-pointer text-sm font-bold text-gray-500 hover:text-gray-800"
                  >
                    ← Back to checklist
                  </button>
                  <SelfieCamera
                    key={cameraKey}
                    onSubmit={handleSharedSelfie}
                    intro="Take a live selfie of the member. It will be matched with the profile photo. A normal distance is fine."
                  />
                </>
              )}

              {photoStatus === 'verifying' && (
                <div className="grid justify-items-center py-12 text-center">
                  <Loader2 className="h-10 w-10 animate-spin text-[#d9043d]" />
                  <h2 className="mt-4 text-lg font-black text-gray-950">Verifying selfie</h2>
                  <p className="mt-2 max-w-xs text-sm font-semibold text-gray-500">
                    This usually takes a few seconds. Please don&apos;t close this page.
                  </p>
                </div>
              )}

              {photoStatus === 'scanning' && sessionId && (
                <div className="mx-auto max-w-md">
                  <ThemeProvider>
                    <FaceLivenessDetector
                      sessionId={sessionId}
                      region={import.meta.env.VITE_AWS_REKOGNITION_REGION || 'ap-south-1'}
                      onAnalysisComplete={handleAnalysisComplete}
                      onError={handleLivenessError}
                    />
                  </ThemeProvider>
                </div>
              )}

              {photoStatus === 'completed' && (
                <div className="grid justify-items-center py-8 text-center">
                  <CheckCircle className="h-14 w-14 text-emerald-600" />
                  <h2 className="mt-4 text-xl font-black text-emerald-700">Photo verified</h2>
                  {similarity ? (
                    <p className="mt-1 text-sm font-semibold text-gray-500">{Math.round(similarity)}% match</p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setActiveFlow(null)}
                    className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-bold text-white"
                  >
                    Back to checklist
                  </button>
                </div>
              )}

              {photoStatus === 'failed' && (
                <div className="grid justify-items-center py-8 text-center">
                  <AlertCircle className="h-14 w-14 text-rose-500" />
                  <h2 className="mt-4 text-xl font-black text-rose-700">Verification failed</h2>
                  <p className="mt-2 max-w-xs text-sm font-semibold text-gray-500">{photoError}</p>
                  {photoErrorAction === 'retry' ? (
                    <button
                      type="button"
                      onClick={retryPhoto}
                      className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-bold text-white"
                    >
                      Try again
                    </button>
                  ) : photoErrorAction === 'refresh' ? (
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-bold text-white"
                    >
                      Refresh page
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveFlow(null)}
                      className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-bold text-white"
                    >
                      Back to checklist
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeFlow === 'aadhaar' && (
            <div className="p-6">
              {aadhaarStep === 'enter-number' && (
                <form onSubmit={submitAadhaarNumber} className="space-y-4">
                  <label className="block">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-gray-800">Aadhaar number</span>

                      {aadhaarPrefilled ? (
                        <button
                          type="button"
                          onClick={() => {
                            // Cancel restores the saved number.
                            if (editingAadhaar) setAadhaarNumber(savedAadhaarNumber);
                            setEditingAadhaar((prev) => !prev);
                            setAadhaarError('');
                          }}
                          disabled={aadhaarLoading}
                          className="cursor-pointer text-xs font-semibold text-[#d9043d] underline underline-offset-2 disabled:cursor-not-allowed disabled:text-gray-400"
                        >
                          {editingAadhaar ? 'Cancel' : 'Edit'}
                        </button>
                      ) : null}
                    </span>
                    <span className="mt-2 flex h-12 items-center gap-3 rounded-md border border-gray-200 px-3 focus-within:border-[#d9043d]">
                      <Fingerprint className="h-5 w-5 text-gray-400" />
                      <input
                        value={aadhaarNumber}
                        onChange={(e) => setAadhaarNumber(formatAadhaarNumber(e.target.value))}
                        readOnly={aadhaarPrefilled && !editingAadhaar}
                        inputMode="numeric"
                        placeholder="1234 5678 9012"
                        className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm font-bold text-gray-950 outline-none placeholder:text-gray-400 read-only:text-gray-600"
                      />
                    </span>

                    {aadhaarPrefilled && !editingAadhaar ? (
                      <span className="mt-1 block text-xs text-gray-500">
                        Aadhaar number saved with this profile. Tap Edit if it is incorrect.
                      </span>
                    ) : null}
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-gray-800">Linked Aadhaar mobile number</span>
                    <span className="mt-2 flex h-12 items-center gap-3 rounded-md border border-gray-200 px-3 focus-within:border-[#d9043d]">
                      <Smartphone className="h-5 w-5 text-gray-400" />
                      <input
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(digitsOnly(e.target.value).slice(0, 15))}
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="10-digit mobile number"
                        className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm font-bold text-gray-950 outline-none placeholder:text-gray-400"
                      />
                    </span>
                  </label>
                  {aadhaarError ? <p className="text-sm font-semibold text-red-600">{aadhaarError}</p> : null}
                  <button
                    type="submit"
                    disabled={aadhaarLoading}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {aadhaarLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Send OTP
                  </button>
                </form>
              )}

              {aadhaarStep === 'enter-otp' && (
                <form onSubmit={submitOtp} className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-bold text-gray-800">Enter OTP</span>
                    <span className="mt-2 flex h-12 items-center gap-3 rounded-md border border-gray-200 px-3 focus-within:border-[#d9043d]">
                      <Smartphone className="h-5 w-5 text-gray-400" />
                      <input
                        value={otp}
                        onChange={(e) => setOtp(digitsOnly(e.target.value).slice(0, 6))}
                        inputMode="numeric"
                        placeholder="6-digit OTP"
                        className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm font-bold text-gray-950 outline-none placeholder:text-gray-400"
                      />
                    </span>
                  </label>
                  {aadhaarError ? <p className="text-sm font-semibold text-red-600">{aadhaarError}</p> : null}
                  <button
                    type="submit"
                    disabled={aadhaarLoading}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {aadhaarLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Verify
                  </button>
                </form>
              )}

              {aadhaarStep === 'success' && (
                <div className="grid justify-items-center py-8 text-center">
                  <CheckCircle className="h-14 w-14 text-emerald-600" />
                  <h2 className="mt-4 text-xl font-black text-emerald-700">Aadhaar verified</h2>
                  <button
                    type="button"
                    onClick={() => setActiveFlow(null)}
                    className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-bold text-white"
                  >
                    Back to checklist
                  </button>
                </div>
              )}
            </div>
          )}
        </article>
      </main>
    </div>
  );
};

export default VerifyRelativePicture;