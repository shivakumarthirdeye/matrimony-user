import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Amplify } from 'aws-amplify';
import { FaceLivenessDetector } from '@aws-amplify/ui-react-liveness';
import { ThemeProvider } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CameraswitchRoundedIcon from '@mui/icons-material/CameraswitchRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import {
  startFaceLivenessSession,
  getFaceLivenessResult,
} from '../profileService.js';
import { isProfilePictureVerified } from '../../verification/verificationPrompt.js';

Amplify.configure({
  Auth: {
    Cognito: {
      identityPoolId: import.meta.env.VITE_AWS_IDENTITY_POOL_ID,
      allowGuestAccess: true,
    },
  },
});

// If the browser has never been asked, this triggers the native camera
// permission prompt. If access was previously blocked, the browser won't
// re-prompt (that's a browser security rule, not something we can override),
// so we surface a clear message telling the user how to fix it themselves.
const requestCameraAccess = async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Camera access is not supported in this browser.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  stream.getTracks().forEach((track) => track.stop());
};

const cameraAccessErrorMessage = (error) => {
  if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
    return 'Camera access was denied. Please allow camera access for this site in your browser settings and try again.';
  }
  if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') {
    return 'No camera was detected. Please connect a camera and try again.';
  }
  if (error?.name === 'NotReadableError' || error?.name === 'TrackStartError') {
    return 'Your camera is turned off or already in use by another app. Please turn it on and try again.';
  }
  return 'Please turn on your camera and allow access to continue verification.';
};

const LIVENESS_ERROR_MESSAGES = {
  CAMERA_ACCESS_ERROR:
    'Camera access was denied. Please allow camera access for this site in your browser settings and try again.',
  DEFAULT_CAMERA_NOT_FOUND_ERROR: 'No camera was detected. Please connect a camera and try again.',
  CAMERA_FRAMERATE_ERROR:
    'Your camera feed was too unstable to verify. Please try again in better lighting.',
};

const VerifyProfilePictureRekognition = () => {
  const navigate = useNavigate();
  const { refreshProfile, profile, headerProfile } = useOutletContext() || {};

  // Latest known profile, checked when the page starts so an already-verified
  // photo doesn't open another face check (Back from My Profile used to).
  const knownProfileRef = useRef(null);
  useEffect(() => {
    knownProfileRef.current = profile || headerProfile || null;
  }, [profile, headerProfile]);

  const sessionStartedRef = useRef(false);

  const [status, setStatus] = useState('initializing');
  const [errorMessage, setErrorMessage] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const startVerification = useCallback(async () => {
    setStatus('initializing');
    setErrorMessage('');
    setVerificationResult(null);

    if (knownProfileRef.current && isProfilePictureVerified(knownProfileRef.current)) {
      setStatus('already');
      return;
    }

    try {
      await requestCameraAccess();
    } catch (cameraError) {
      console.error('Camera access check failed:', cameraError);
      setStatus('failed');
      setErrorMessage(cameraAccessErrorMessage(cameraError));
      return;
    }

    try {
      const session = await startFaceLivenessSession();
      setSessionId(session.sessionId);
      setStatus('scanning');
    } catch (error) {
      if (error?.data?.code === 'PHOTO_ALREADY_VERIFIED') {
        setStatus('already');
        return;
      }
      console.error('Failed to start liveness session:', error);
      setStatus('failed');
      setErrorMessage(error?.message || 'Could not start face verification.');
    }
  }, []);

  const handleAnalysisComplete = async () => {
    try {
      const verificationResponse = await getFaceLivenessResult(sessionId);

      await refreshProfile?.();

      setVerificationResult({
        matched: verificationResponse?.matched,
        similarity: verificationResponse?.similarity,
      });

      setStatus(verificationResponse?.matched ? 'completed' : 'failed');
      if (!verificationResponse?.matched) {
        setErrorMessage('Your live face did not match your profile picture.');
      }
    } catch (error) {
      console.error('Face verification failed:', error);
      setStatus('failed');
      setErrorMessage(error?.message || 'Face verification could not be completed.');
    }
  };

  const handleLivenessError = (livenessError) => {
    console.error('Liveness detector error:', livenessError);
    setStatus('failed');
    setErrorMessage(
      LIVENESS_ERROR_MESSAGES[livenessError?.state] ||
        'The verification session encountered an error. Please try again.',
    );
  };

  useEffect(() => {
    if (sessionStartedRef.current) return;
    sessionStartedRef.current = true;
    startVerification();
  }, [startVerification]);

  // After a successful check, go to Home (replacing this page in history so
  // Back can't land on the selfie page and start another check).
  const goHome = useCallback(() => navigate('/', { replace: true }), [navigate]);

  useEffect(() => {
    if (status !== 'completed') return undefined;
    const timer = window.setTimeout(goHome, 3000);
    return () => window.clearTimeout(timer);
  }, [status, goHome]);

  const handleRetry = () => {
    sessionStartedRef.current = false;
    startVerification();
  };

  const isProcessing = status === 'initializing';

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-10 text-slate-950 sm:px-6 lg:px-8">
      <main className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate('/profile')}
          disabled={isProcessing}
          className="mb-5 inline-flex cursor-pointer items-center gap-2 text-sm font-black text-slate-600 transition hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowBackRoundedIcon fontSize="small" />
          Back to profile
        </button>

        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <header className="border-b border-slate-200 px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-md bg-teal-50 text-teal-700">
                <VerifiedRoundedIcon />
              </span>

              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-950">
                  Verify profile picture
                </h1>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Complete a live face verification check.
                </p>
              </div>
            </div>
          </header>

          <section className="p-6">
            {status === 'initializing' && (
              <div className="grid justify-items-center py-12 text-center">
                <span className="grid h-16 w-16 animate-pulse place-items-center rounded-full bg-teal-50 text-teal-700">
                  <CameraswitchRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-xl font-black">Initializing verification</h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  Preparing the secure camera verification session.
                </p>
              </div>
            )}

            {status === 'scanning' && sessionId && (
              <div className="mx-auto max-w-lg">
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

            {status === 'completed' && (
              <div className="grid justify-items-center py-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircleRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-2xl font-black text-emerald-700">
                  Profile picture verified
                </h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  Your live face matched your current profile picture.
                </p>

                <div className="mt-7 w-full max-w-sm rounded-lg border border-emerald-100 bg-emerald-50 px-6 py-5">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">
                    Similarity
                  </p>
                  <p className="mt-3 text-5xl font-black leading-none text-slate-950">
                    {verificationResult?.similarity
                      ? `${Math.round(verificationResult.similarity)}%`
                      : '-'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={goHome}
                  className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-teal-600 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                >
                  Continue to Home
                </button>
                <p className="mt-3 text-xs font-semibold text-slate-400">
                  Taking you to Home...
                </p>
              </div>
            )}

            {status === 'already' && (
              <div className="grid justify-items-center py-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircleRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-2xl font-black text-emerald-700">
                  Already verified
                </h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  Your current profile picture is already verified. No need to verify again.
                </p>
                <button
                  type="button"
                  onClick={goHome}
                  className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-teal-600 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                >
                  Go to Home
                </button>
              </div>
            )}

            {status === 'failed' && (
              <div className="grid justify-items-center py-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-50 text-rose-600">
                  <ErrorRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-2xl font-black text-rose-700">
                  Verification failed
                </h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-slate-950 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                >
                  Try again
                </button>
              </div>
            )}
          </section>
        </article>
      </main>
    </div>
  );
};

export default VerifyProfilePictureRekognition;