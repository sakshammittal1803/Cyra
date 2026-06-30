// Utility functions for handling device permissions

// Check if the current connection is secure (HTTPS or localhost)
export const isSecureContext = () => {
  // Modern browsers allow media access on localhost even without HTTPS
  const isLocalhost = window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1' ||
                     window.location.hostname === '::1';
  
  // For development, also check for local network IPs
  const isLocalNetwork = window.location.hostname.startsWith('192.168.') ||
                         window.location.hostname.startsWith('10.') ||
                         window.location.hostname.startsWith('172.');
  
  return window.isSecureContext || 
         window.location.protocol === 'https:' || 
         isLocalhost ||
         (isLocalNetwork && window.location.protocol === 'http:'); // Allow HTTP on local network for dev
};

export const requestMicrophonePermission = async () => {
  if (!isSecureContext()) {
    return {
      granted: false,
      error: 'NotSecureContext',
      message: 'Microphone access requires a secure connection (HTTPS). Please use HTTPS or localhost.'
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Stop the stream immediately as we just needed permission
    stream.getTracks().forEach(track => track.stop());
    return { granted: true };
  } catch (error) {
    console.error('Microphone permission error:', error);
    return { 
      granted: false, 
      error: error.name,
      message: getMicrophoneErrorMessage(error.name)
    };
  }
};

export const requestCameraPermission = async () => {
  if (!isSecureContext()) {
    return {
      granted: false,
      error: 'NotSecureContext',
      message: 'Camera access requires a secure connection (HTTPS). Please use HTTPS or localhost.'
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { 
        facingMode: 'environment',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      } 
    });
    return { granted: true, stream };
  } catch (error) {
    console.error('Camera permission error:', error);
    return { 
      granted: false, 
      error: error.name,
      message: getCameraErrorMessage(error.name)
    };
  }
};

export const requestMicrophoneAndCameraPermission = async () => {
  if (!isSecureContext()) {
    return {
      granted: false,
      error: 'NotSecureContext',
      message: 'Media access requires a secure connection (HTTPS). Please use HTTPS or localhost.'
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: true, 
      video: { 
        facingMode: 'environment',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      } 
    });
    return { granted: true, stream };
  } catch (error) {
    console.error('Media permission error:', error);
    return { 
      granted: false, 
      error: error.name,
      message: getMediaErrorMessage(error.name)
    };
  }
};

export const checkPermissionStatus = async (permissionName) => {
  try {
    if ('permissions' in navigator) {
      const permission = await navigator.permissions.query({ name: permissionName });
      return permission.state; // 'granted', 'denied', or 'prompt'
    }
    return 'unknown';
  } catch (error) {
    console.error('Permission check error:', error);
    return 'unknown';
  }
};

export const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
         window.innerWidth <= 768;
};

const getMicrophoneErrorMessage = (errorName) => {
  switch (errorName) {
    case 'NotAllowedError':
      return 'Microphone access denied. Please allow microphone access in your browser settings to use voice input.';
    case 'NotFoundError':
      return 'No microphone found on this device.';
    case 'NotSupportedError':
      return 'Microphone not supported on this device.';
    case 'NotReadableError':
      return 'Microphone is being used by another application.';
    case 'NotSecureContext':
      return 'Microphone access requires HTTPS. Please use a secure connection.';
    default:
      return 'Unable to access microphone. Please check your browser settings and ensure you\'re using HTTPS.';
  }
};

const getCameraErrorMessage = (errorName) => {
  switch (errorName) {
    case 'NotAllowedError':
      return 'Camera access denied. Please allow camera access in your browser settings to scan QR codes.';
    case 'NotFoundError':
      return 'No camera found on this device.';
    case 'NotSupportedError':
      return 'Camera not supported on this device.';
    case 'NotReadableError':
      return 'Camera is being used by another application.';
    case 'NotSecureContext':
      return 'Camera access requires HTTPS. Please use a secure connection.';
    default:
      return 'Unable to access camera. Please check your browser settings and ensure you\'re using HTTPS.';
  }
};

const getMediaErrorMessage = (errorName) => {
  switch (errorName) {
    case 'NotAllowedError':
      return 'Media access denied. Please allow camera and microphone access in your browser settings.';
    case 'NotFoundError':
      return 'Camera or microphone not found on this device.';
    case 'NotSupportedError':
      return 'Media devices not supported on this device.';
    case 'NotReadableError':
      return 'Media devices are being used by another application.';
    case 'NotSecureContext':
      return 'Media access requires HTTPS. Please use a secure connection.';
    default:
      return 'Unable to access media devices. Please check your browser settings and ensure you\'re using HTTPS.';
  }
};