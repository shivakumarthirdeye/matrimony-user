import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import { Loader2 } from 'lucide-react';
import SelfieCamera from '../components/SelfieCamera.jsx';
import { verifySelfiePhoto, getFaceVerificationProvider } from '../profileService.js';
import VerifyProfilePictureRekognition from './VerifyProfilePictureRekognition.jsx';
import { isProfilePictureVerified } from '../../verification/verificationPrompt.js';
import { getSelfieVerificationError, SELFIE_NOT_MATCHED_MESSAGE } from '../selfieVerificationErrors.js';

// Profile photo verification. The server decides per member which check is
// used: the Surepass selfie check (this page) or the AWS live check
// (VerifyProfilePictureRekognition, shown unchanged). Until the client
// approves Surepass only tester accounts get it.
const VerifyProfilePictureSelfie = () => {
  // null = asking the server
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    let active = true;
    getFaceVerificationProvider()
      .then((data) => {
        if (active) setProvider(data?.provider === 'selfie' ? 'selfie' : 'live');
      })
      .catch(() => {
        // Older server or network hiccup: keep the existing AWS check.
        if (active) setProvider('live');
      });
    return () => {
      active = false;
    };
  }, []);

  if (!provider) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f8fb] px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (provider === 'live') return <VerifyProfilePictureRekognition />;

  return <SelfieVerification />;
};

const SelfieVerification = () => {
  const navigate = useNavigate();
  const { refreshProfile, profile, headerProfile } = useOutletContext() || {};

  // camera | verifying | completed | already | failed
  const [status, setStatus] = useState('camera');
  const [errorInfo, setErrorInfo] = useState(null);
  const [similarity, setSimilarity] = useState(null);
  const [cameraKey, setCameraKey] = useState(0);
  const submittingRef = useRef(false);

  // Already verified for the current photo: don't ask for another selfie.
  const knownProfile = profile || headerProfile || null;
  const view =
    status === 'camera' && knownProfile && isProfilePictureVerified(knownProfile) ? 'already' : status;

  const handleSelfie = async (selfieBlob) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setStatus('verifying');
    setErrorInfo(null);

    try {
      const result = await verifySelfiePhoto(selfieBlob);
      setSimilarity(result?.similarity ?? null);

      if (result?.alreadyVerified) {
        await refreshProfile?.();
        setStatus('already');
      } else if (result?.matched) {
        await refreshProfile?.();
        setStatus('completed');
      } else {
        setErrorInfo({ message: SELFIE_NOT_MATCHED_MESSAGE, action: 'retry' });
        setStatus('failed');
      }
    } catch (error) {
      console.error('Selfie verification failed:', error);
      setErrorInfo(getSelfieVerificationError(error));
      setStatus('failed');
    } finally {
      submittingRef.current = false;
    }
  };

  // After a successful check, go to Home (replacing this page in history so
  // Back can't land on the selfie page and start another check).
  const goHome = useCallback(() => navigate('/', { replace: true }), [navigate]);

  useEffect(() => {
    if (status !== 'completed') return undefined;
    const timer = window.setTimeout(goHome, 3000);
    return () => window.clearTimeout(timer);
  }, [status, goHome]);

  const retry = () => {
    setErrorInfo(null);
    setCameraKey((key) => key + 1); // fresh camera component
    setStatus('camera');
  };

  const isProcessing = view === 'verifying';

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
                  Take a live selfie to confirm your profile photo is really you.
                </p>
              </div>
            </div>
          </header>

          <section className="p-6">
            {view === 'camera' && <SelfieCamera key={cameraKey} onSubmit={handleSelfie} />}

            {view === 'verifying' && (
              <div className="grid justify-items-center py-12 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-teal-600" />
                <h2 className="mt-5 text-xl font-black">Verifying your selfie</h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  Checking it is a live photo and comparing it with your profile picture. This
                  usually takes a few seconds. Please don&apos;t close this page.
                </p>
              </div>
            )}

            {view === 'completed' && (
              <div className="grid justify-items-center py-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircleRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-2xl font-black text-emerald-700">
                  Profile picture verified
                </h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  Your selfie matched your current profile picture.
                </p>

                <div className="mt-7 w-full max-w-sm rounded-lg border border-emerald-100 bg-emerald-50 px-6 py-5">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">
                    Similarity
                  </p>
                  <p className="mt-3 text-5xl font-black leading-none text-slate-950">
                    {similarity ? `${Math.round(similarity)}%` : '-'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={goHome}
                  className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-teal-600 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                >
                  Continue to Home
                </button>
                <p className="mt-3 text-xs font-semibold text-slate-400">Taking you to Home...</p>
              </div>
            )}

            {view === 'already' && (
              <div className="grid justify-items-center py-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircleRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-2xl font-black text-emerald-700">Already verified</h2>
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

            {view === 'failed' && errorInfo && (
              <div className="grid justify-items-center py-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-50 text-rose-600">
                  <ErrorRoundedIcon fontSize="large" />
                </span>
                <h2 className="mt-5 text-2xl font-black text-rose-700">Verification failed</h2>
                <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">
                  {errorInfo.message}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {errorInfo.action === 'retry' && (
                    <button
                      type="button"
                      onClick={retry}
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-slate-950 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                    >
                      Try again
                    </button>
                  )}
                  {errorInfo.action === 'refresh' && (
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-slate-950 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                    >
                      Refresh page
                    </button>
                  )}
                  {(errorInfo.action === 'wait' || errorInfo.action === 'photo-problem') && (
                    <button
                      type="button"
                      onClick={() => navigate('/profile')}
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-slate-950 px-6 text-sm font-black text-white transition hover:bg-teal-700"
                    >
                      Back to profile
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </article>
      </main>
    </div>
  );
};

export default VerifyProfilePictureSelfie;
