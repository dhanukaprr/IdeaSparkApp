import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { X, Copy, Check, ExternalLink, Smartphone } from "lucide-react";
import { SessionData } from "../types";

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: SessionData | null;
}

export function QrCodeModal({ isOpen, onClose, session }: QrCodeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  const joinUrl = session
    ? `${window.location.origin}/?session=${session.code}`
    : window.location.origin;

  useEffect(() => {
    if (isOpen && canvasRef.current && session) {
      QRCode.toCanvas(
        canvasRef.current,
        joinUrl,
        {
          width: 280,
          margin: 2,
          color: {
            dark: "#0f172a", // Slate 900
            light: "#ffffff",
          },
        },
        (error) => {
          if (error) console.error("Error generating QR code:", error);
        }
      );
    }
  }, [isOpen, joinUrl, session]);

  if (!isOpen || !session) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150 font-sans">
      <div className="bg-white border-t-8 border-blue-600 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-center text-slate-900">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title & Target */}
        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider mb-2">
            <Smartphone className="w-3.5 h-3.5" />
            Scan to Join Live Session
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            {session.businessName}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Point your smartphone camera to submit and vote on ideas
          </p>
        </div>

        {/* High Contrast QR Canvas */}
        <div className="flex justify-center my-3">
          <div className="p-3.5 bg-slate-50 rounded-3xl shadow-inner inline-block border-2 border-slate-200">
            <canvas ref={canvasRef} className="rounded-2xl max-w-full h-auto" />
          </div>
        </div>

        {/* Session Code & Instructions */}
        <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="text-xs text-slate-500 uppercase font-black tracking-wider">
            Room PIN
          </div>
          <div className="text-3xl font-mono font-black text-blue-600 tracking-widest my-1">
            {session.code}
          </div>
          <p className="text-xs text-slate-600 font-medium">
            Or open: <span className="font-mono font-bold text-slate-900">{window.location.host}</span>
          </p>
        </div>

        {/* Copy & Direct Link Buttons */}
        <div className="mt-5 flex gap-2">
          <button
            onClick={handleCopy}
            className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 border border-slate-200 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-400" />}
            {copied ? "Link Copied!" : "Copy Direct Link"}
          </button>
          
          <a
            href={joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-lg shadow-indigo-200 flex items-center justify-center gap-1.5 transition-transform active:scale-95"
          >
            Open <ExternalLink className="w-4 h-4" />
          </a>
        </div>

      </div>
    </div>
  );
}
