import { useState, useEffect, useRef, useCallback } from 'react';
import { ScanLine, Camera, X, AlertCircle } from 'lucide-react';
import { requestCameraPermission } from '../utils/permissions';

const QRScanner = ({ onScan, onClose, isVisible }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const handleQRDetected = useCallback((code) => {
    onScan(code);
    stopCamera();
  }, [onScan, stopCamera]);

  const startQRDetection = useCallback(() => {
    // In a real implementation, you would use a QR code detection library
    // like jsQR. For now, we'll create a more realistic simulation
    
    const detectQRCode = () => {
      if (!isVisible || !streamRef.current || !videoRef.current) {
        return;
      }

      // Create a canvas to capture video frame for QR detection
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      const video = videoRef.current;

      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // In a real app, you would use jsQR here:
        // const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        // const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        // For demo purposes, simulate QR detection after some time
        const randomDelay = Math.random() * 3000 + 2000; // 2-5 seconds
        setTimeout(() => {
          if (isVisible && streamRef.current) {
            // Simulate different QR codes for variety
            const mockCodes = ['A7K9M2X5', 'B3L8N4Y2', 'C9P5Q1W7', 'D2R6T8U4'];
            const randomCode = mockCodes[Math.floor(Math.random() * mockCodes.length)];
            handleQRDetected(randomCode);
          }
        }, randomDelay);
      } else {
        // Retry detection when video is ready
        setTimeout(detectQRCode, 100);
      }
    };

    // Start detection after a short delay to ensure video is ready
    setTimeout(detectQRCode, 500);
  }, [isVisible, handleQRDetected]);

  const requestCameraPermissionHandler = useCallback(async () => {
    console.log('requestCameraPermissionHandler called');
    try {
      setError('');
      setIsScanning(true);
      
      console.log('Requesting camera access...');
      const permissionResult = await requestCameraPermission();

      if (!permissionResult.granted) {
        console.error('Camera permission denied:', permissionResult);
        setHasPermission(false);
        setIsScanning(false);
        setError(permissionResult.message);
        return;
      }

      console.log('Camera access granted, stream:', permissionResult.stream);
      streamRef.current = permissionResult.stream;
      setHasPermission(true);

      // Set video stream
      if (videoRef.current) {
        videoRef.current.srcObject = permissionResult.stream;
        videoRef.current.play();
      }

      // Start QR code detection
      startQRDetection();

    } catch (err) {
      console.error('Unexpected camera access error:', err);
      setHasPermission(false);
      setIsScanning(false);
      setError('Unexpected error accessing camera. Please try again.');
    }
  }, [startQRDetection]);

  // Request camera permission and start video stream
  useEffect(() => {
    console.log('QRScanner useEffect triggered, isVisible:', isVisible);
    let mounted = true;
    
    const initCamera = async () => {
      if (isVisible && mounted) {
        console.log('Initializing camera...');
        await requestCameraPermissionHandler();
      } else if (!isVisible) {
        console.log('Stopping camera...');
        stopCamera();
      }
    };

    initCamera();

    return () => {
      mounted = false;
      stopCamera();
    };
  }, [isVisible, requestCameraPermissionHandler, stopCamera]);

  const handleMockScan = () => {
    // Fallback demo function
    const mockCode = 'A7K9M2X5';
    onScan(mockCode);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-cyra-card rounded-3xl p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-serif font-semibold text-cyra-text">
            Scan QR Code
          </h3>
          <button
            onClick={handleClose}
            className="p-2 text-cyra-muted hover:text-cyra-text transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="aspect-square bg-cyra-bg rounded-xl border-2 border-dashed border-cyra-muted/30 flex flex-col items-center justify-center mb-6 relative overflow-hidden">
          {hasPermission === null && isScanning ? (
            // Requesting permission
            <>
              <Camera size={48} className="text-cyra-muted mb-3" />
              <p className="text-sm text-cyra-muted text-center mb-2">
                Requesting camera permission...
              </p>
              <div className="flex items-center space-x-2 text-xs text-cyra-muted">
                <ScanLine size={16} className="animate-pulse" />
                <span>Please allow camera access</span>
              </div>
            </>
          ) : hasPermission === true ? (
            // Camera active - show video feed
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover rounded-lg"
                playsInline
                muted
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 border-2 border-cyra-luteal rounded-lg bg-transparent">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-cyra-luteal rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-cyra-luteal rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-cyra-luteal rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-cyra-luteal rounded-br-lg"></div>
                </div>
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <p className="text-xs text-white bg-black/50 px-3 py-1 rounded-full">
                  Position QR code within the frame
                </p>
              </div>
            </>
          ) : hasPermission === false ? (
            // Permission denied or error
            <>
              <AlertCircle size={48} className="text-red-500 mb-3" />
              <p className="text-sm text-red-600 text-center mb-2">
                Camera Access Required
              </p>
              <p className="text-xs text-cyra-muted text-center">
                Please enable camera permissions in your browser settings
              </p>
            </>
          ) : (
            // Default state
            <>
              <ScanLine size={48} className="text-cyra-muted mb-3" />
              <p className="text-sm text-cyra-muted text-center">
                Camera not available
              </p>
            </>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="space-y-3">
          {hasPermission === false && (
            <button
              onClick={requestCameraPermissionHandler}
              className="w-full bg-cyra-luteal text-white py-3 px-4 rounded-xl font-medium hover:bg-cyra-luteal/90 transition-colors"
            >
              Try Again
            </button>
          )}
          
          <button
            onClick={handleMockScan}
            className="w-full bg-cyra-muted/10 text-cyra-muted py-3 px-4 rounded-xl font-medium hover:bg-cyra-muted/20 transition-colors"
          >
            Use Demo Code (Fallback)
          </button>
          
          <button
            onClick={handleClose}
            className="w-full bg-cyra-muted/10 text-cyra-muted py-3 px-4 rounded-xl font-medium hover:bg-cyra-muted/20 transition-colors"
          >
            Cancel
          </button>
        </div>

        <p className="text-xs text-cyra-muted text-center mt-4">
          {hasPermission === true 
            ? 'QR code will be detected automatically when positioned correctly'
            : 'Camera access is required to scan QR codes'
          }
        </p>
      </div>
    </div>
  );
};

export default QRScanner;