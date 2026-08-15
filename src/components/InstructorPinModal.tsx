import { useState, type FormEvent, useEffect, useRef } from "react";
import { Lock, ShieldCheck, AlertCircle, KeyRound, ArrowLeft } from "lucide-react";
import { INSTRUCTOR_PIN } from "../lib/api";

interface InstructorPinModalProps {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export function InstructorPinModal({
  isOpen,
  onSuccess,
  onClose,
}: InstructorPinModalProps) {
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPinInput("");
      setError(null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (pinInput.trim() === INSTRUCTOR_PIN) {
      setIsVerifying(true);
      setTimeout(() => {
        setIsVerifying(false);
        onSuccess();
      }, 300);
    } else {
      setError("Incorrect PIN. Access restricted to workshop leaders.");
      setPinInput("");
      inputRef.current?.focus();
    }
  };

  const handleDigitClick = (digit: string) => {
    if (pinInput.length < 6) {
      const nextPin = pinInput + digit;
      setPinInput(nextPin);
      if (nextPin.length === 6) {
        if (nextPin === INSTRUCTOR_PIN) {
          setIsVerifying(true);
          setTimeout(() => {
            setIsVerifying(false);
            onSuccess();
          }, 300);
        } else {
          setError("Incorrect PIN. Access restricted to workshop leaders.");
          setPinInput("");
        }
      }
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150 font-sans">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-2 border-slate-200 text-slate-900 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-colors"
          title="Return to workshop"
        >
          ✕
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center mb-3 shadow-inner">
            <Lock className="w-7 h-7 text-amber-600" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider mb-1.5 border border-slate-200">
            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
            Instructor Authorization
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Enter Instructor PIN
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xs font-medium">
            Session controls, case study customization, and live workshop phase transitions are restricted to instructors.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* PIN Input & Visual Dots */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex justify-center gap-2 mb-3">
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const hasDigit = index < pinInput.length;
                return (
                  <div
                    key={index}
                    className={`w-11 h-13 rounded-2xl flex items-center justify-center text-xl font-black font-mono transition-all border-2 ${
                      hasDigit
                        ? "bg-indigo-50 border-indigo-500 text-indigo-900 shadow-sm scale-105"
                        : index === pinInput.length
                        ? "bg-white border-slate-400 shadow-inner ring-2 ring-indigo-200"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                    }`}
                  >
                    {hasDigit ? "•" : ""}
                  </div>
                );
              })}
            </div>

            <input
              ref={inputRef}
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setPinInput(val);
                setError(null);
                if (val.length === 6 && val === INSTRUCTOR_PIN) {
                  setIsVerifying(true);
                  setTimeout(() => {
                    setIsVerifying(false);
                    onSuccess();
                  }, 250);
                }
              }}
              className="w-full text-center py-2.5 px-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono tracking-widest text-lg font-black bg-slate-50"
              placeholder="••••••"
              autoFocus
            />
          </div>

          {/* Quick Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigitClick(digit)}
                className="py-3 rounded-2xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-900 active:scale-95 text-slate-800 font-black text-base transition-all border border-slate-200"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-all border border-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleDigitClick("0")}
              className="py-3 rounded-2xl bg-slate-100 hover:bg-indigo-50 hover:text-indigo-900 active:scale-95 text-slate-800 font-black text-base transition-all border border-slate-200"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="py-3 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 font-bold text-xs transition-all border border-slate-200"
            >
              ⌫
            </button>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isVerifying || pinInput.length < 6}
              className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-lg shadow-indigo-200 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <ShieldCheck className="w-4 h-4 animate-bounce text-indigo-200" />
                  <span>Verifying PIN...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Unlock Instructor Controls</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
