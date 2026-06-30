import { useState, useRef, useEffect } from 'react';
import { X, Camera, AlertCircle, CheckCircle } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { verifyQRCodeData } from '../services/authService';

const QRPartnerScanner = ({ isOpen, onClose, onScanSuccess, onScanError }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hasPermission, setHasPermission] = useState(false);
  const scannerRef = useRef(null);
  const qrCodeScannerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      startScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = async () => {
    try {
      setError('');
      setSuccess('');
      setIsScanning(true);

      // Initialize Html5Qrcode scanner
      const html5QrCode = new Html5Qrcode("qr-reader");
      qrCodeScannerRef.current = html5QrCode;

      // Start scanning
      await html5QrCode.start(
        { facingMode: "environment" }, // Use back camera
        {
          fps: 10, // Frames per second
          qrbox: { width: 250, height: 250 }, // Scanning box size
          aspectRatio: 1.0
        },
        handleQRCodeScanned,
        handleScanFailure
      );

      setHasPermission(true);
      console.log('✅ QR Scanner started successfully');
    } catch (err) {
      console.error('❌ Camera access error:', err);
      setError('Camera access denied. Please enable camera permissions in your browser settings.');
      setIsScanning(false);
      setHasPermission(false);
    }
  };

  const stopScanner = async () => {
    try {
      if (qrCodeScannerRef.current && qrCodeScannerRef.current.isScanning) {
        await qrCodeScannerRef.current.stop();
        await qrCodeScannerRef.current.clear();
        console.log('🛑 QR Scanner stopped');
      }
    } catch (err) {
      console.error('Error stopping scanner:', err);
    }
    
    qrCodeScannerRef.current = null;
    setIsScanning(false);
    setHasPermission(false);
  };

  const handleQRCodeScanned = async (decodedText, decodedResult) => {
    console.log('📷 QR Code detected:', decodedText);
    
    try {
      // Stop scanning immediately after successful scan
      await stopScanner();
      
      setSuccess('QR Code detected! Verifying...');
      
      // Check if it's a Cyra partner QR code or just a regular code
      let partnerCode = decodedText;
      let verificationData = null;
      
      // Try to parse as JSON (Cyra QR format)
      if (decodedText.startsWith('{') || decodedText.includes('cyra')) {
        try {
          const qrData = JSON.parse(decodedText);
          if (qrData.type === 'cyra_partner_link' && qrData.code) {
            partnerCode = qrData.code;
            verificationData = qrData;
            console.log('✅ Valid Cyra QR code format detected');
          }
        } catch (parseError) {
          // Not JSON, might be a URL
          if (decodedText.includes('cyra.app') || decodedText.includes('partner')) {
            // Extract code from URL
            const urlMatch = decodedText.match(/\/link\/([A-Z0-9-]+)/i);
            if (urlMatch) {
              partnerCode = urlMatch[1];
              console.log('✅ Extracted code from URL:', partnerCode);
            }
          }
        }
      }
      
      // Verify the QR code data
      if (verificationData) {
        const verification = await verifyQRCodeData(JSON.stringify(verificationData));
        if (verification.valid) {
          setSuccess('✅ Partner code verified successfully!');
          setTimeout(() => {
            onScanSuccess(decodedText, { partnerCode: verification.data.partnerCode });
          }, 1000);
          return;
        } else {
          console.warn('⚠️ QR verification failed, using code anyway for demo');
        }
      }
      
      // For demo mode or non-Cyra QR codes, accept any code
      setSuccess(`✅ Code detected: ${partnerCode}`);
      setTimeout(() => {
        onScanSuccess(decodedText, { partnerCode });
      }, 1000);
      
    } catch (err) {
      console.error('❌ QR processing error:', err);
      setError('Failed to process QR code. Please try again.');
      setTimeout(() => {
        setError('');
        startScanner(); // Restart scanner
      }, 2000);
    }
  };

  const handleScanFailure = (error) => {
    // This is called frequently when no QR code is detected, so we don't log it
    // Only log actual errors
    if (error && !error.includes('NotFoundException')) {
      console.warn('QR Scan error:', error);
    }
  };

  const handleManualInput = async () => {
    // For demo purposes, simulate a valid QR code scan
    const demoCode = `DEMO-${Date.now().toString().slice(-4)}`;
    
    await stopScanner();
    setSuccess(`✅ Demo code generated: ${demoCode}`);
    
    setTimeout(() => {
      onScanSuccess(demoCode, { partnerCode: demoCode });
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Scan Partner QR Code</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Camera View */}
        <div className="relative bg-gray-900">
          <div id="qr-reader" className="w-full"></div>
          
          {!hasPermission && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <div className="text-center text-white">
                <Camera size={48} className="mx-auto mb-4 opacity-50 animate-pulse" />
                <p className="text-sm opacity-75">Starting camera...</p>
              </div>
            </div>
          )}
        </div>

        {/* Success Message */}
        {success && (
          <div className="p-4 bg-green-50 border-l-4 border-green-400">
            <div className="flex items-center">
              <CheckCircle size={16} className="text-green-400 mr-2" />
              <p className="text-sm text-green-700">{success}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border-l-4 border-red-400">
            <div className="flex items-center">
              <AlertCircle size={16} className="text-red-400 mr-2" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="p-4 bg-gray-50">
          <p className="text-sm text-gray-600 mb-3">
            {hasPermission 
              ? '📸 Point your camera at your partner\'s QR code' 
              : '🎥 Requesting camera access...'}
          </p>
          
          {/* Demo button for testing */}
          <button
            onClick={handleManualInput}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            🎭 Demo: Generate Test Code
          </button>
          
          <p className="text-xs text-gray-500 mt-2 text-center">
            Demo Mode: Any QR code will work for testing
          </p>
        </div>
      </div>
    </div>
  );
};

export default QRPartnerScanner;