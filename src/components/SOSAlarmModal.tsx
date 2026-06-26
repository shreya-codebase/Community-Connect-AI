import React from "react";
import { 
  Bell, AlertTriangle, PhoneCall, Volume2, VolumeX, Radio, 
  Flame, Droplets, Zap, ShieldAlert, X, HeartPulse, Send, CheckCircle2, Navigation
} from "lucide-react";

interface SOSAlert {
  id: string;
  type: string;
  location: string;
  reporter: string;
  timestamp: string;
  severity: "critical" | "high";
  validations: number;
  status: "active" | "dispatched" | "secured";
}

interface SOSAlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserName: string;
}

const DEFAULT_ALERTS: SOSAlert[] = [
  {
    id: "sos-1",
    type: "Live Powerlines Down",
    location: "Oakwood Ave & 4th Street",
    reporter: "Marcus Brody",
    timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    severity: "critical",
    validations: 4,
    status: "dispatched"
  },
  {
    id: "sos-2",
    type: "Severe Flash Flooding",
    location: "Underpass at Route 9 North",
    reporter: "Elena Rostova",
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    severity: "high",
    validations: 8,
    status: "active"
  }
];

export default function SOSAlarmModal({ isOpen, onClose, currentUserName }: SOSAlarmModalProps) {
  const [alerts, setAlerts] = React.useState<SOSAlert[]>(() => {
    const saved = localStorage.getItem("community_connect_sos_alerts");
    return saved ? JSON.parse(saved) : DEFAULT_ALERTS;
  });

  const [isSirenOn, setIsSirenOn] = React.useState(false);
  const [sosType, setSosType] = React.useState("Severe Flash Flooding");
  const [sosLocation, setSosLocation] = React.useState("");
  const [sosCustomNotes, setSosCustomNotes] = React.useState("");
  const [hasBroadcasted, setHasBroadcasted] = React.useState(false);
  const [validatedIds, setValidatedIds] = React.useState<string[]>([]);

  // Audio nodes refs for oscillator siren sound
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const oscillatorRef = React.useRef<OscillatorNode | null>(null);
  const gainRef = React.useRef<GainNode | null>(null);
  const sirenIntervalRef = React.useRef<any>(null);

  React.useEffect(() => {
    localStorage.setItem("community_connect_sos_alerts", JSON.stringify(alerts));
  }, [alerts]);

  // Clean up audio on unmount
  React.useEffect(() => {
    return () => {
      stopSirenAudio();
    };
  }, []);

  const startSirenAudio = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      
      if (oscillatorRef.current) return;

      const audioCtx = audioCtxRef.current;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(650, audioCtx.currentTime);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime); // low safety volume

      osc.start();
      
      oscillatorRef.current = osc;
      gainRef.current = gain;

      // Pitch sweep simulation
      let direction = true;
      sirenIntervalRef.current = setInterval(() => {
        if (!oscillatorRef.current || !audioCtxRef.current) return;
        const time = audioCtxRef.current.currentTime;
        oscillatorRef.current.frequency.cancelScheduledValues(time);
        oscillatorRef.current.frequency.setValueAtTime(oscillatorRef.current.frequency.value, time);
        // sweep between 600Hz and 950Hz
        oscillatorRef.current.frequency.exponentialRampToValueAtTime(
          direction ? 950 : 600, 
          time + 0.35
        );
        direction = !direction;
      }, 400);

      setIsSirenOn(true);
    } catch (e) {
      console.error("Web Audio API not fully initialized or supported:", e);
    }
  };

  const stopSirenAudio = () => {
    try {
      if (sirenIntervalRef.current) {
        clearInterval(sirenIntervalRef.current);
        sirenIntervalRef.current = null;
      }
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
        oscillatorRef.current = null;
      }
      if (gainRef.current) {
        gainRef.current.disconnect();
        gainRef.current = null;
      }
      setIsSirenOn(false);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleSiren = () => {
    if (isSirenOn) {
      stopSirenAudio();
    } else {
      startSirenAudio();
    }
  };

  const handleBroadcastSOS = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sosLocation.trim()) return;

    const newAlert: SOSAlert = {
      id: `sos-${Date.now()}`,
      type: sosType,
      location: sosLocation.trim() + (sosCustomNotes.trim() ? ` (${sosCustomNotes.trim()})` : ""),
      reporter: currentUserName || "Resident",
      timestamp: new Date().toISOString(),
      severity: "critical",
      validations: 1,
      status: "active"
    };

    setAlerts([newAlert, ...alerts]);
    setSosLocation("");
    setSosCustomNotes("");
    setHasBroadcasted(true);
    
    // Auto reset broadcast success message
    setTimeout(() => {
      setHasBroadcasted(false);
    }, 5000);
  };

  const handleValidate = (id: string) => {
    if (validatedIds.includes(id)) return;
    setValidatedIds([...validatedIds, id]);
    setAlerts(alerts.map(a => a.id === id ? { ...a, validations: a.validations + 1 } : a));
  };

  const getEmergencyIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes("wire") || t.includes("power") || t.includes("electric")) {
      return <Zap className="h-5 w-5 text-amber-500" />;
    }
    if (t.includes("water") || t.includes("flood") || t.includes("drain")) {
      return <Droplets className="h-5 w-5 text-blue-500" />;
    }
    if (t.includes("fire") || t.includes("gas") || t.includes("smoke")) {
      return <Flame className="h-5 w-5 text-rose-500" />;
    }
    if (t.includes("medical") || t.includes("accident") || t.includes("injury")) {
      return <HeartPulse className="h-5 w-5 text-red-500" />;
    }
    return <AlertTriangle className="h-5 w-5 text-orange-500" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" id="sos-modal-overlay">
      {/* Main Panel Box */}
      <div 
        className={`relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-rose-100 flex flex-col md:flex-row max-h-[90vh] transition-all duration-300 ${
          isSirenOn ? "ring-8 ring-red-500/20 animate-pulse-slow" : ""
        }`} 
        id="sos-modal-box"
      >
        {/* Siren flash effect overlay inside card container when siren is active */}
        {isSirenOn && (
          <div className="absolute inset-0 pointer-events-none border-4 border-rose-500/80 animate-pulse z-50 rounded-3xl"></div>
        )}

        {/* LEFT COLUMN: ACTIVE DISPATCH SYSTEM & BROADCAST MODULE */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between bg-slate-900 text-white border-r border-slate-800" id="sos-left-panel">
          <div>
            {/* Header / Brand of SOS */}
            <div className="flex items-center justify-between mb-5" id="sos-header">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping"></span>
                <span className="bg-rose-500 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded tracking-widest uppercase">
                  MUNICIPAL SOS
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-800 rounded-lg p-1">
                <button
                  id="btn-toggle-siren"
                  onClick={toggleSiren}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    isSirenOn 
                      ? "bg-rose-600 text-white shadow-lg animate-bounce" 
                      : "bg-slate-700 text-slate-300 hover:text-white"
                  }`}
                  title={isSirenOn ? "Mute Siren Pitch" : "Sound Emergency Siren Tone"}
                >
                  {isSirenOn ? <Volume2 className="h-3.5 w-3.5 animate-pulse" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {isSirenOn ? "SIREN SOUNDING" : "TEST SIREN"}
                </button>
              </div>
            </div>

            <h3 className="text-xl font-black font-display tracking-tight text-white flex items-center gap-2" id="sos-system-title">
              <ShieldAlert className="h-6 w-6 text-rose-500" />
              Emergency Dispatch & SOS
            </h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Immediately notify community supervisors and nearby residents of high-criticality public safety hazards. Do not use for general requests.
            </p>

            {/* Broadcast Form */}
            <form onSubmit={handleBroadcastSOS} className="space-y-4" id="sos-broadcast-form">
              <div className="space-y-1.5" id="sos-field-type">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Select Crisis Hazard Type
                </label>
                <div className="grid grid-cols-2 gap-2" id="sos-type-buttons">
                  {[
                    "Live Powerlines Down",
                    "Severe Flash Flooding",
                    "Toxic Gas / Chemical Leak",
                    "Major Structural Collapse",
                  ].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSosType(type)}
                      className={`py-2 px-2.5 rounded-xl text-left text-xs font-semibold transition-all border ${
                        sosType === type 
                          ? "bg-rose-600/20 border-rose-500 text-rose-400" 
                          : "bg-slate-800/40 border-slate-700 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5" id="sos-field-location">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Precise Distress Location
                </label>
                <div className="relative">
                  <Navigation className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="input-sos-location"
                    type="text"
                    required
                    value={sosLocation}
                    onChange={(e) => setSosLocation(e.target.value)}
                    placeholder="e.g., Intersection of Maple St and 5th Ave"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5" id="sos-field-notes">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Additional Danger Details (Optional)
                </label>
                <textarea
                  id="textarea-sos-notes"
                  rows={2}
                  value={sosCustomNotes}
                  onChange={(e) => setSosCustomNotes(e.target.value)}
                  placeholder="Include details e.g. Sparks flying, cars blocked, water rapidly rising..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 resize-none"
                />
              </div>

              <button
                id="btn-broadcast-sos"
                type="submit"
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-md shadow-rose-950/50 flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <Radio className="h-4 w-4 animate-pulse text-white" />
                BROADCAST DISTRESS SIGNAL
              </button>
            </form>

            {hasBroadcasted && (
              <div className="mt-4 p-3 bg-emerald-950/60 border border-emerald-800 rounded-xl text-xs text-emerald-300 flex items-center gap-2 animate-fade-in" id="sos-success-alert">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Distress signal broadcasted! Nearby emergency monitors have been alerted.</span>
              </div>
            )}
          </div>

          {/* Simulated radar map graphic */}
          <div className="mt-6 border-t border-slate-800 pt-4 flex items-center gap-4" id="sos-radar-container">
            <div className="relative h-16 w-16 rounded-full bg-slate-950 border border-emerald-900/50 overflow-hidden flex items-center justify-center shrink-0" id="radar-screen">
              <div className="absolute inset-0 rounded-full border border-emerald-500/20 scale-75 animate-ping"></div>
              <div className="absolute h-full w-0.5 bg-emerald-500/20 left-1/2"></div>
              <div className="absolute w-full h-0.5 bg-emerald-500/20 top-1/2"></div>
              {/* Radar beam rotater */}
              <div className="absolute inset-0 bg-conic-radar origin-center rounded-full animate-spin-slow"></div>
              <div className="absolute h-1.5 w-1.5 rounded-full bg-rose-500 top-4 right-5 animate-ping"></div>
              <div className="absolute h-1.5 w-1.5 rounded-full bg-amber-500 bottom-5 left-4 animate-ping"></div>
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider font-bold text-slate-500 block">Live Area Scan</span>
              <span className="text-xs font-bold text-slate-300">Signal Range • 1.5 km active radius</span>
              <p className="text-[10px] text-slate-500">Continuous GPS monitoring & distress wave emission.</p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE PUBLIC SOS ALERTS & SPEED DIALS */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between bg-slate-50" id="sos-right-panel">
          <div>
            <div className="flex items-center justify-between mb-4" id="sos-right-header">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 font-mono">
                Active Public SOS Alerts
              </h4>
              <button 
                id="btn-close-sos-modal"
                onClick={() => {
                  stopSirenAudio();
                  onClose();
                }}
                className="text-slate-400 hover:text-slate-800 h-7 w-7 flex items-center justify-center rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* List of active SOS */}
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1" id="sos-alerts-list">
              {alerts.length === 0 ? (
                <div className="py-12 text-center text-slate-400" id="sos-empty">
                  <p className="text-xs italic">No active safety distress reports in your area.</p>
                </div>
              ) : (
                alerts.map((item) => {
                  const isVerifiedByMe = validatedIds.includes(item.id);
                  return (
                    <div 
                      key={item.id}
                      className="bg-white border border-rose-100 rounded-2xl p-3.5 shadow-sm space-y-2.5 hover:border-rose-200 transition-all"
                      id={`sos-item-${item.id}`}
                    >
                      <div className="flex items-start justify-between" id="sos-item-top">
                        <div className="flex items-center gap-2.5" id="sos-item-title-row">
                          <div className="p-2 rounded-xl bg-slate-100 shrink-0" id="sos-item-icon">
                            {getEmergencyIcon(item.type)}
                          </div>
                          <div>
                            <span className="text-xs font-black text-slate-900 block leading-tight">{item.type}</span>
                            <span className="text-[10px] font-medium text-slate-400">By {item.reporter} • {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                        </div>

                        <span className={`text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded ${
                          item.status === "active" 
                            ? "bg-rose-100 text-rose-800 animate-pulse" 
                            : item.status === "dispatched"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`} id="sos-item-badge">
                          {item.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg font-mono flex items-center gap-1" id="sos-item-desc">
                        <Navigation className="h-3 w-3 text-slate-400 shrink-0" />
                        <span>{item.location}</span>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-2" id="sos-item-actions">
                        <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-medium">
                          <Bell className="h-3 w-3" />
                          <span>{item.validations} local validations</span>
                        </div>

                        {item.status === "active" && (
                          <button
                            id={`btn-validate-sos-${item.id}`}
                            type="button"
                            onClick={() => handleValidate(item.id)}
                            disabled={isVerifiedByMe}
                            className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                              isVerifiedByMe 
                                ? "bg-emerald-50 text-emerald-700" 
                                : "bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-transparent hover:border-rose-100"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {isVerifiedByMe ? "Verified Safe" : "I See This Too"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Helpline Hotline Cards */}
          <div className="border-t border-slate-200 pt-4 mt-4" id="sos-helplines-section">
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 font-mono block mb-2.5">
              Emergency Services Contact Hotlines
            </span>
            <div className="grid grid-cols-2 gap-2" id="sos-helpline-grid">
              <a 
                href="tel:911"
                className="flex items-center gap-2 bg-white border border-slate-200 hover:border-red-300 p-2 rounded-xl transition-all group"
                id="helpline-police"
              >
                <div className="p-1.5 rounded-lg bg-red-50 text-red-600 group-hover:bg-red-100">
                  <PhoneCall className="h-3 w-3" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-slate-900 block">Immediate Danger</span>
                  <span className="text-[9px] text-red-600 font-mono font-bold">Call 911</span>
                </div>
              </a>

              <div 
                className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-xl"
                id="helpline-municipal"
              >
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <PhoneCall className="h-3 w-3" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-slate-900 block">Municipal Hotline</span>
                  <span className="text-[9px] text-indigo-600 font-mono font-bold">Call 311</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
