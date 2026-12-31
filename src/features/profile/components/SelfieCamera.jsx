import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, CameraOff, Loader2, RefreshCw, SwitchCamera } from 'lucide-react';

// Live-camera selfie capture for face verification (Surepass). There is no
// file upload on purpose: the selfie must come straight from the camera.
//
// Props:
//   onSubmit(blob)  called with the captured JPEG when the member confirms
//   busy            true while the parent is verifying (disables buttons)
//   intro           optional text shown on the "turn on camera" screen

const MAX_SIDE = 1280;

const isMobileDevice = () =>
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

// Turns a getUserMedia failure into { title, message, kind }.
const describeCameraError = (error) => {
  const name = error?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      kind: 'denied',
      title: 'Camera access is blocked',
      message: isMobileDevice()
        ? 'Please allow camera access for this site: open your browser settings (or tap the icon next to the web address), set Camera to Allow, then tap "Try again".'
        : 'Please allow camera access for this site: click the camera or lock icon in the address bar, set Camera to Allow, then click "Try again". You may need to reload the page.',
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return {
      kind: 'missing',
      title: 'No camera found',
      message: 'We could not find a camera on this device. Please connect a camera, or open this page on your phone.',
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return {
      kind: 'busy',
      title: 'Camera is in use',
      message: 'Your camera is being used by another app or tab (for example a video call). Please close it and try again.',
    };
  }
  return {
    kind: 'unknown',
    title: 'Could not start the camera',
    message: 'Something went wrong while starting your camera. Please try again.',
  };
};

const getUnsupportedReason = () => {
  if (typeof window === 'undefined') return null;
  if (!window.isSecureContext) {
    return 'The camera only works on a secure (https) page. Please open the website using https and try again.';
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    return 'This browser does not support the camera. Please use the latest Chrome, Safari, Edge or Firefox.';
  }
  return null;
};

const SelfieCamera = ({ onSubmit, busy = false, intro }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const mountedRef = useRef(true);

  // intro | starting | live | preview | error
  const [phase, setPhase] = useState('intro');
  const [cameraError, setCameraError] = useState(null);
  const [facingMode, setFacingMode] = useState('user');
  const [canSwitchCamera, setCanSwitchCamera] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [capturedUrl, setCapturedUrl] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);

  const unsupportedReason = getUnsupportedReason();

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopStream();
    };
  }, [stopStream]);

  // Free the preview image URL when it changes or on unmount.
  useEffect(
    () => () => {
      if (capturedUrl) URL.revokeObjectURL(capturedUrl);
    },
    [capturedUrl],
  );

  // If the browser already remembers "blocked", say so up front: it will not
  // show the permission prompt again until the member changes the setting.
  useEffect(() => {
    let status;
    const update = () => setPermissionDenied(status?.state === 'denied');
    navigator.permissions
      ?.query?.({ name: 'camera' })
      .then((result) => {
        status = result;
        update();
        result.addEventListener?.('change', update);
      })
      .catch(() => {});
    return () => status?.removeEventListener?.('change', update);
  }, []);

  const startCamera = useCallback(
    async (mode = facingMode) => {
      if (unsupportedReason) return;
      stopStream();
      setCameraError(null);
      setPhase('starting');

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch (firstError) {
        let lastError = firstError;
        // Some cameras reject the size/facing hints; retry with any camera.
        if (firstError?.name === 'OverconstrainedError' || firstError?.name === 'ConstraintNotSatisfiedError') {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          } catch (retryError) {
            lastError = retryError;
          }
        }
        if (!stream) {
          if (!mountedRef.current) return;
          console.error('Camera start failed:', lastError);
          const described = describeCameraError(lastError);
          if (described.kind === 'denied') setPermissionDenied(true);
          setCameraError(described);
          setPhase('error');
          return;
        }
      }

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setPermissionDenied(false);

      // Camera unplugged, or access revoked while the page is open.
      stream.getVideoTracks().forEach((track) => {
        track.addEventListener('ended', () => {
          if (!mountedRef.current || streamRef.current !== stream) return;
          setCameraError({
            kind: 'ended',
            title: 'Camera stopped',
            message: 'Your camera was turned off or disconnected. Please try again.',
          });
          setPhase('error');
        });
      });

      setPhase('live');

      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (mountedRef.current) {
          setCanSwitchCamera(devices.filter((d) => d.kind === 'videoinput').length > 1);
        }
      } catch {
        // switching is optional
      }
    },
    [facingMode, stopStream, unsupportedReason],
  );

  // Attach the stream once the <video> element is on screen.
  useEffect(() => {
    if (phase !== 'live' || !videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    video.srcObject = streamRef.current;
    video.play?.().catch(() => {});
  }, [phase]);

  const switchCamera = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    startCamera(next);
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError({
        kind: 'unknown',
        title: 'Camera is not ready',
        message: 'Please wait a moment for the camera to start, then try again.',
      });
      setPhase('error');
      return;
    }

    const scale = Math.min(1, MAX_SIDE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!mountedRef.current) return;
        if (!blob) {
          setCameraError({
            kind: 'unknown',
            title: 'Could not take the photo',
            message: 'Something went wrong while taking the photo. Please try again.',
          });
          setPhase('error');
          return;
        }
        stopStream(); // turn the camera light off while reviewing
        setCapturedBlob(blob);
        setCapturedUrl(URL.createObjectURL(blob));
        setPhase('preview');
      },
      'image/jpeg',
      0.9,
    );
  };

  const retake = () => {
    setCapturedBlob(null);
    setCapturedUrl('');
    startCamera();
  };

  const submit = () => {
    if (capturedBlob && !busy) onSubmit?.(capturedBlob);
  };

  if (unsupportedReason) {
    return (
      <div className="grid justify-items-center py-8 text-center">
        <CameraOff className="h-12 w-12 text-rose-500" />
        <h2 className="mt-4 text-xl font-black text-slate-950">Camera not available</h2>
        <p className="mt-2 max-w-md text-sm font-semibold text-slate-500">{unsupportedReason}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      {phase === 'intro' && (
        <div className="grid justify-items-center py-6 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-50 text-[#d9043d]">
            <Camera className="h-8 w-8" />
          </span>
          <h2 className="mt-5 text-xl font-black text-slate-950">Take a selfie</h2>
          <p className="mt-2 max-w-sm text-sm font-semibold text-slate-500">
            {intro ||
              'We will match a live selfie with your profile photo. Hold your phone or sit at a normal distance. You do not need to come close to the camera.'}
          </p>
          <ul className="mt-4 space-y-1 text-left text-xs font-semibold text-slate-500">
            <li>• Face the camera in good light</li>
            <li>• Only you should be in the photo</li>
            <li>• Remove sunglasses or a mask</li>
          </ul>
          {permissionDenied ? (
            <p className="mt-4 max-w-sm rounded-md bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
              Camera access is currently blocked for this site. Allow it in your browser settings
              (the icon next to the web address), then continue.
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => startCamera()}
            className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] px-6 text-sm font-black text-white transition hover:bg-[#bd0035]"
          >
            <Camera className="h-4 w-4" />
            Turn on camera
          </button>
          <p className="mt-3 text-xs font-semibold text-slate-400">
            Your browser will ask for permission to use the camera.
          </p>
        </div>
      )}

      {phase === 'starting' && (
        <div className="grid justify-items-center py-12 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-[#d9043d]" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Starting camera... If your browser asks, tap <strong>Allow</strong>.
          </p>
        </div>
      )}

      {phase === 'live' && (
        <div>
          <div className="relative overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="block aspect-[3/4] w-full object-cover"
              style={facingMode === 'user' ? { transform: 'scaleX(-1)' } : undefined}
            />
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="h-[62%] w-[58%] rounded-[50%] border-4 border-white/70 shadow-[0_0_0_9999px_rgba(0,0,0,0.25)]" />
            </div>
            {canSwitchCamera ? (
              <button
                type="button"
                onClick={switchCamera}
                aria-label="Switch camera"
                className="absolute right-3 top-3 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm"
              >
                <SwitchCamera className="h-5 w-5" />
              </button>
            ) : null}
          </div>
          <p className="mt-3 text-center text-xs font-semibold text-slate-500">
            Keep your whole face inside the oval, at a normal distance.
          </p>
          <button
            type="button"
            onClick={capture}
            className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] text-sm font-black text-white transition hover:bg-[#bd0035]"
          >
            <Camera className="h-5 w-5" />
            Take selfie
          </button>
        </div>
      )}

      {phase === 'preview' && capturedUrl && (
        <div>
          <img
            src={capturedUrl}
            alt="Your selfie"
            className="block aspect-[3/4] w-full rounded-xl object-cover"
            style={facingMode === 'user' ? { transform: 'scaleX(-1)' } : undefined}
          />
          <p className="mt-3 text-center text-xs font-semibold text-slate-500">
            Is your face clear and well lit?
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={retake}
              disabled={busy}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-sm font-black text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" />
              Retake
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={busy}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#d9043d] text-sm font-black text-white transition hover:bg-[#bd0035] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? 'Verifying...' : 'Use this photo'}
            </button>
          </div>
        </div>
      )}

      {phase === 'error' && cameraError && (
        <div className="grid justify-items-center py-8 text-center">
          <AlertCircle className="h-12 w-12 text-rose-500" />
          <h2 className="mt-4 text-xl font-black text-slate-950">{cameraError.title}</h2>
          <p className="mt-2 max-w-sm text-sm font-semibold text-slate-500">{cameraError.message}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startCamera()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-slate-950 px-6 text-sm font-black text-white transition hover:bg-slate-800"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
            {cameraError.kind === 'denied' ? (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white px-6 text-sm font-black text-slate-800 transition hover:bg-slate-50"
              >
                Reload page
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default SelfieCamera;
