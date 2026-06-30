import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, UserPlus, Settings, QrCode, Camera, RefreshCw, Unlink } from 'lucide-react';
import { partnerInsights } from '../data/mockData';
import { getCurrentCycleDay, getCurrentPhase } from '../utils/cycleCalculations';
import { requestMicrophoneAndCameraPermission, isMobileDevice } from '../utils/permissions';
import { useUser } from '../context/UserContext';
import { getUserData, getPartnerConnection, disconnectPartner, regeneratePartnerCode } from '../services/authService';

const Partner = () => {
  const { user } = useUser();
  
  // Calculate current cycle day and phase dynamically using user's cycle parameters
  const currentCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
  const phase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
  
  // State management
  const [isLinked, setIsLinked] = useState(user.gender === 'male');
  const [partnerCode, setPartnerCode] = useState('');
  const [qrData, setQrData] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [connectionData, setConnectionData] = useState(null);
  
  // Load user data and partner connection on mount
  useEffect(() => {
    const loadUserData = async () => {
      if (!user?.uid) return;
      
      try {
        setLoading(true);
        
        // Get current user data
        const userData = await getUserData(user.uid);
        if (userData.data) {
          const userInfo = userData.data;
          
          // Set partner code and QR data
          if (userInfo.partnerCode) {
            setPartnerCode(userInfo.partnerCode);
          }
          
          if (userInfo.qrCodeData) {
            setQrData(userInfo.qrCodeData.qrData || '');
            setLinkUrl(userInfo.qrCodeData.linkUrl || '');
          }
          
          // Check if user is linked
          if (userInfo.partnerId) {
            setIsLinked(true);
            
            // Get connection details
            const connection = await getPartnerConnection(user.uid);
            if (connection.data) {
              setConnectionData(connection.data);
            }
          } else {
            setIsLinked(false);
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadUserData();
  }, [user?.uid]);
  
  const insight = partnerInsights[phase.id];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(partnerCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };
  
  const handleDisconnectPartner = async () => {
    if (!user?.uid) return;
    
    try {
      setLoading(true);
      const result = await disconnectPartner(user.uid);
      
      if (result.success) {
        setIsLinked(false);
        setConnectionData(null);
        // Reload user data to get updated partner code
        const userData = await getUserData(user.uid);
        if (userData.data?.partnerCode) {
          setPartnerCode(userData.data.partnerCode);
          if (userData.data.qrCodeData) {
            setQrData(userData.data.qrCodeData.qrData || '');
            setLinkUrl(userData.data.qrCodeData.linkUrl || '');
          }
        }
      } else {
        console.error('Failed to disconnect partner:', result.error);
      }
    } catch (error) {
      console.error('Error disconnecting partner:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRegenerateCode = async () => {
    if (!user?.uid || user.gender !== 'female') return;
    
    try {
      setLoading(true);
      const result = await regeneratePartnerCode(user.uid);
      
      if (result.success) {
        setPartnerCode(result.partnerCode);
        setQrData(result.qrData.qrData);
        setLinkUrl(result.qrData.linkUrl);
        setIsLinked(false);
        setConnectionData(null);
      } else {
        console.error('Failed to regenerate partner code:', result.error);
      }
    } catch (error) {
      console.error('Error regenerating partner code:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen px-6 py-8 pb-32 md:pb-40 max-w-3xl mx-auto bg-cyra-bg dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyra-ovulation border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-cyra-muted dark:text-slate-400">Loading partner connection...</p>
        </div>
      </div>
    );
  }

  if (!isLinked) {
    return (
      <div className="min-h-screen px-6 py-8 pb-32 md:pb-40 max-w-3xl mx-auto bg-cyra-bg dark:bg-slate-900">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-serif font-bold text-cyra-text dark:text-slate-100 mb-2">Partner Connection</h1>
              <p className="text-cyra-muted dark:text-slate-400 text-sm font-medium">Share your cycle insights with your partner.</p>
            </div>
          </div>
        </header>

        <div className="bg-cyra-card dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-cyra-muted/10 dark:border-slate-700 mb-6">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-cyra-ovulationLight rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-8 h-8 text-cyra-ovulation" />
            </div>
            <h2 className="text-xl font-serif font-semibold text-cyra-text mb-2">Connect Your Partner</h2>
            <p className="text-cyra-muted text-sm leading-relaxed">
              Share your unique code or QR code with your partner so they can access supportive insights about your cycle.
            </p>
          </div>

          <div className="space-y-6">
            {/* Unique Code Section */}
            <div className="bg-cyra-bg rounded-2xl p-6 border border-cyra-muted/10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif font-semibold text-cyra-text">Your Unique Code</h3>
                {user.gender === 'female' && (
                  <button
                    onClick={handleRegenerateCode}
                    disabled={loading}
                    className="flex items-center space-x-1 text-xs text-cyra-ovulation hover:text-cyra-ovulation/80 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                    <span>New Code</span>
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between bg-white rounded-xl p-4 border border-cyra-muted/20">
                <span className="font-mono text-2xl font-bold text-cyra-text tracking-widest">
                  {partnerCode || 'Loading...'}
                </span>
                <button
                  onClick={handleCopyCode}
                  disabled={!partnerCode}
                  className="flex items-center space-x-2 bg-cyra-text text-white px-4 py-2 rounded-lg hover:bg-cyra-text/90 transition-all active:scale-95 disabled:opacity-50"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span className="text-sm font-medium">
                    {copied ? 'Copied!' : 'Copy'}
                  </span>
                </button>
              </div>
              <p className="text-xs text-cyra-muted mt-2">
                Share this unique code with your partner to connect your accounts securely.
              </p>
            </div>

            {/* QR Code Section */}
            <div className="bg-cyra-bg rounded-2xl p-6 border border-cyra-muted/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-semibold text-cyra-text">QR Code</h3>
                <button
                  onClick={() => setShowQR(!showQR)}
                  className="flex items-center space-x-2 text-cyra-ovulation hover:text-cyra-ovulation/80 transition-colors"
                >
                  <QrCode size={16} />
                  <span className="text-sm font-medium">
                    {showQR ? 'Hide' : 'Show'} QR
                  </span>
                </button>
              </div>
              
              {showQR && qrData && (
                <div className="flex justify-center">
                  <div className="bg-white p-4 rounded-xl border border-cyra-muted/20">
                    <QRCodeSVG 
                      value={qrData}
                      size={200}
                      bgColor="#FFFFFF"
                      fgColor="#2C2C2A"
                      level="H"
                      marginSize={4}
                      includeMargin={true}
                    />
                  </div>
                </div>
              )}
              
              {showQR && !qrData && (
                <div className="flex justify-center">
                  <div className="bg-cyra-muted/10 p-8 rounded-xl border border-cyra-muted/20">
                    <p className="text-cyra-muted text-sm">QR code loading...</p>
                  </div>
                </div>
              )}
              
              <p className="text-xs text-cyra-muted mt-3">
                Your partner can scan this secure QR code to quickly connect. QR codes expire after 24 hours for security.
              </p>
            </div>
          </div>

          {/* Mock Link Button */}
          <div className="mt-8 pt-6 border-t border-cyra-muted/10">
            <button
              onClick={() => setIsLinked(true)}
              className="w-full bg-cyra-ovulation text-white py-3 px-6 rounded-xl font-medium hover:bg-cyra-ovulation/90 transition-all active:scale-95 shadow-sm"
            >
              Simulate Partner Connected
            </button>
            <p className="text-xs text-cyra-muted text-center mt-2">
              (Demo button - in real app, partner would use the code)
            </p>
          </div>
        </div>

        <div className="bg-cyra-lutealLight rounded-2xl p-6 border border-cyra-luteal/20">
          <h3 className="font-serif font-semibold text-cyra-text mb-2">Privacy & Control</h3>
          <ul className="space-y-2 text-sm text-cyra-text/80">
            <li className="flex items-start">
              <span className="w-1.5 h-1.5 rounded-full bg-cyra-luteal mt-1.5 mr-3 shrink-0"></span>
              Your partner will only see supportive insights, not detailed tracking data
            </li>
            <li className="flex items-start">
              <span className="w-1.5 h-1.5 rounded-full bg-cyra-luteal mt-1.5 mr-3 shrink-0"></span>
              You can disconnect your partner at any time
            </li>
            <li className="flex items-start">
              <span className="w-1.5 h-1.5 rounded-full bg-cyra-luteal mt-1.5 mr-3 shrink-0"></span>
              All data remains under your control
            </li>
          </ul>
        </div>
      </div>
    );
  }

  // Connected Partner View
  return (
    <div className="min-h-screen px-6 py-8 pb-32 md:pb-40 max-w-3xl mx-auto bg-cyra-bg dark:bg-slate-900">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-cyra-text dark:text-slate-100 mb-2">
            {user.gender === 'male' ? 'Partner Support' : 'Partner View'}
          </h1>
          <p className="text-cyra-muted dark:text-slate-400 text-sm font-medium">
            {user.gender === 'male' 
              ? 'Understanding your partner\'s cycle to provide better support.' 
              : 'A simplified translation, just for you.'
            }
          </p>
          {connectionData && (
            <div className="mt-2 flex items-center space-x-2 text-xs text-cyra-muted">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span>
                Connected via {connectionData.connectionMethod === 'qr_code' ? 'QR Code' : 'Manual Code'} 
                {connectionData.createdAt && ` on ${new Date(connectionData.createdAt).toLocaleDateString()}`}
              </span>
            </div>
          )}
        </div>
        {user.gender === 'female' && (
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDisconnectPartner}
              disabled={loading}
              className="p-2 text-red-500 hover:text-red-600 transition-colors disabled:opacity-50"
              title="Disconnect Partner"
            >
              <Unlink size={20} />
            </button>
            <button
              onClick={() => setIsLinked(false)}
              className="p-2 text-cyra-muted hover:text-cyra-text transition-colors"
              title="Manage Connection"
            >
              <Settings size={20} />
            </button>
          </div>
        )}
      </header>

      <div className={`${phase.bgClass} rounded-[2rem] p-8 text-white shadow-lg mb-8 relative overflow-hidden`}>
        {/* Ambient glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
        
        <span className="text-xs font-bold uppercase tracking-widest text-white/70 block mb-2">
          {user.gender === 'male' ? 'Her Current Phase' : 'Current Phase'}
        </span>
        <h2 className="text-4xl font-serif font-medium mb-1">{phase.name}</h2>
        <span className="text-sm text-white/90">Cycle Day {currentCycleDay}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-6">
        <section className="bg-cyra-card dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-cyra-muted/10 dark:border-slate-700 h-full">
          <h3 className="font-serif text-lg font-semibold text-cyra-text dark:text-slate-100 mb-4">
            {user.gender === 'male' ? 'She might be feeling...' : 'You might be feeling...'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {insight.symptoms.map((symptom, i) => (
              <span key={i} className={`px-4 py-2 ${phase.lightBgClass} ${phase.textClass} rounded-full text-sm font-medium`}>
                {symptom}
              </span>
            ))}
          </div>
        </section>

        <section className="bg-cyra-card dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-cyra-muted/10 dark:border-slate-700 h-full">
          <h3 className="font-serif text-lg font-semibold text-cyra-text dark:text-slate-100 mb-4">
            {user.gender === 'male' ? 'Ways you can support right now' : 'Self-care suggestions'}
          </h3>
          <ul className="space-y-4">
            {insight.supportTips.map((tip, i) => (
              <li key={i} className="flex items-start">
                <span className={`w-1.5 h-1.5 rounded-full ${phase.bgClass} mt-1.5 mr-3 shrink-0`}></span>
                <span className="text-cyra-text/90 dark:text-slate-300 leading-relaxed text-sm">{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-8 text-center text-xs text-cyra-muted dark:text-slate-400 font-medium bg-cyra-card dark:bg-slate-800 py-3 px-4 rounded-xl border border-cyra-muted/10 dark:border-slate-700 shadow-sm">
        {user.gender === 'male' 
          ? 'Connected to your partner\'s cycle insights. Data is read-only and secure.'
          : 'Your partner has read-only access to selected cycle insights. You control all data sharing.'
        }
        {connectionData && (
          <div className="mt-2 text-xs">
            Connection ID: {connectionData.connectionId?.substring(0, 8)}...
            {connectionData.verificationData && (
              <span className="ml-2 text-green-600">✓ Verified</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Partner;
