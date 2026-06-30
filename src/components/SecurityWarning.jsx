import { AlertTriangle, Shield } from 'lucide-react';
import { isSecureContext } from '../utils/permissions';

const SecurityWarning = () => {
  if (isSecureContext()) {
    return null; // Don't show warning if connection is secure
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
      <div className="flex items-start space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <h3 className="text-sm font-semibold text-amber-800 mb-1">
            Secure Connection Required
          </h3>
          <p className="text-sm text-amber-700 mb-3">
            Camera and microphone access require a secure HTTPS connection. Some features may not work properly.
          </p>
          <div className="flex items-center space-x-2 text-xs text-amber-600">
            <Shield className="w-4 h-4" />
            <span>Use HTTPS or localhost for full functionality</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityWarning;