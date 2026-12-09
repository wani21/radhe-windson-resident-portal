import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  RefreshCw,
  Check,
  X,
  Upload,
  AlertTriangle,
  ShieldAlert,
  Loader2,
  Trash2,
  SwitchCamera,
} from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (dataUrl: string, source: 'CAMERA' | 'UPLOAD') => void;
  title?: string;
  subtitle?: string;
  initialPhotoUrl?: string | null;
}

type CameraStatus =
  | 'IDLE'
  | 'REQUESTING'
  | 'LIVE'
  | 'CAPTURED'
  | 'PERMISSION_DENIED'
  | 'UNAVAILABLE'
  | 'UNSUPPORTED'
  | 'ERROR';

export const CameraCaptureModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Capture Visitor Photograph',
  subtitle = 'Photograph-based gate record (no facial recognition or automated ID matching)',
  initialPhotoUrl = null,
}: CameraCaptureModalProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [status, setStatus] = useState<CameraStatus>(initialPhotoUrl ? 'CAPTURED' : 'IDLE');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(initialPhotoUrl);
  const [photoSource, setPhotoSource] = useState<'CAMERA' | 'UPLOAD'>('CAMERA');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceIndex, setActiveDeviceIndex] = useState(0);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Always clean up camera hardware stream when modal closes or unmounts
  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setStatus(initialPhotoUrl ? 'CAPTURED' : 'IDLE');
      setCapturedUrl(initialPhotoUrl);
      setErrorMessage(null);
    }
    return () => {
      stopStream();
    };
  }, [isOpen, initialPhotoUrl, stopStream]);

  // Attach stream to video element whenever stream becomes LIVE
  useEffect(() => {
    if (status === 'LIVE' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [status]);

  const startCamera = async (deviceId?: string) => {
    stopStream();
    setErrorMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setStatus('UNSUPPORTED');
      setErrorMessage(
        'Live camera access requires a supported browser on localhost or HTTPS. Use manual photo upload below.'
      );
      return;
    }

    setStatus('REQUESTING');
    try {
      const constraints: MediaStreamConstraints = {
        video: deviceId
          ? { deviceId: { exact: deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }
          : { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Enumerate available video input cameras for device switching
      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
        setDevices(videoInputs);
      } catch {
        // ignore enumerate failure
      }

      setStatus('LIVE');
    } catch (err: any) {
      stopStream();
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setStatus('PERMISSION_DENIED');
        setErrorMessage(
          'Camera permission was denied by the browser. Allow camera access in site settings or upload a photo manually.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
        setStatus('UNAVAILABLE');
        setErrorMessage(
          'No active camera device was detected on this machine. Please upload a visitor photo manually.'
        );
      } else {
        setStatus('ERROR');
        setErrorMessage(
          err?.message || 'Unable to access camera hardware. Please use manual photo upload.'
        );
      }
    }
  };

  const handleSwitchCamera = async () => {
    if (devices.length < 2) return;
    const nextIdx = (activeDeviceIndex + 1) % devices.length;
    setActiveDeviceIndex(nextIdx);
    await startCamera(devices[nextIdx].deviceId);
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    // Resize down cleanly to keep localStorage demo storage light
    const targetWidth = Math.min(width, 480);
    const targetHeight = Math.round((height / width) * targetWidth);

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);

    setCapturedUrl(dataUrl);
    setPhotoSource('CAMERA');
    setStatus('CAPTURED');
    stopStream();
  };

  const handleRetake = () => {
    setCapturedUrl(null);
    startCamera(devices[activeDeviceIndex]?.deviceId);
  };

  const handleDiscard = () => {
    stopStream();
    setCapturedUrl(null);
    setStatus('IDLE');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        const maxW = 480;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          stopStream();
          setCapturedUrl(compressed);
          setPhotoSource('UPLOAD');
          setStatus('CAPTURED');
          setErrorMessage(null);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (!capturedUrl) return;
    stopStream();
    onConfirm(capturedUrl, photoSource);
    onClose();
  };

  const handleClose = () => {
    stopStream();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-dialog border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="text-[11px] text-slate-500">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            title="Close camera"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {/* Hidden canvas & file input */}
          <canvas ref={canvasRef} className="hidden" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handleFileUpload}
            className="hidden"
          />

          {/* Viewport */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-[4/3] flex items-center justify-center border border-slate-200">
            {status === 'IDLE' && (
              <div className="text-center p-6 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 text-emerald-400 flex items-center justify-center mx-auto border border-slate-700">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Camera Ready to Activate</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    Camera access starts only when you click &ldquo;Enable Camera&rdquo; below. You may also upload a photo file manually.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => startCamera()}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Enable Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Photo</span>
                  </button>
                </div>
              </div>
            )}

            {status === 'REQUESTING' && (
              <div className="text-center p-6 space-y-2">
                <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                <p className="text-xs font-semibold text-white">Requesting camera permission...</p>
                <p className="text-[11px] text-slate-400">Please click Allow in your browser prompt</p>
              </div>
            )}

            {status === 'LIVE' && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {/* Framing guide overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-44 h-52 rounded-2xl border-2 border-dashed border-emerald-400/70" />
                </div>
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-emerald-400 text-[10px] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE PREVIEW
                </div>
                {devices.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white text-xs flex items-center gap-1.5 transition-colors"
                    title="Switch camera"
                  >
                    <SwitchCamera className="w-4 h-4" />
                    <span className="text-[11px] font-semibold">Switch</span>
                  </button>
                )}
              </>
            )}

            {status === 'CAPTURED' && capturedUrl && (
              <>
                <img
                  src={capturedUrl}
                  alt="Captured visitor"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  {photoSource === 'UPLOAD' ? 'UPLOADED PREVIEW' : 'CAPTURED PREVIEW'}
                </div>
              </>
            )}

            {(status === 'PERMISSION_DENIED' ||
              status === 'UNAVAILABLE' ||
              status === 'UNSUPPORTED' ||
              status === 'ERROR') && (
              <div className="text-center p-6 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    {status === 'PERMISSION_DENIED'
                      ? 'Camera Permission Denied'
                      : status === 'UNAVAILABLE'
                      ? 'No Camera Detected'
                      : status === 'UNSUPPORTED'
                      ? 'Browser Camera Unavailable'
                      : 'Camera Error'}
                  </p>
                  <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => startCamera()}
                    className="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Camera</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Manual Photo Upload</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Privacy Notice */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-600">
            <ShieldAlert className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-800">Local Demo Storage &amp; Privacy Notice:</span>{' '}
              Captured photos are used solely as visual gate records for resident review (no facial recognition). In this demo, images are stored locally in your browser.
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center justify-between gap-2 pt-1">
            {status === 'LIVE' ? (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Instead</span>
                </button>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={handleClose} className="btn-secondary text-xs py-2 px-4">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCapture}
                    className="btn-primary text-xs py-2 px-5 flex items-center gap-2 font-bold"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capture Photo</span>
                  </button>
                </div>
              </>
            ) : status === 'CAPTURED' && capturedUrl ? (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDiscard}
                    className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs"
                    title="Delete unconfirmed photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="btn-primary text-xs py-2.5 px-5 flex items-center gap-2 font-bold"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm &amp; Attach Photo</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                </button>
                <button type="button" onClick={handleClose} className="btn-secondary text-xs py-2 px-4">
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
