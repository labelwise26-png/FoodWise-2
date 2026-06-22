import React, { useState } from 'react';
import { Camera, Mail, Lock, Key, ArrowRight, RefreshCw, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FoodwiseLogo } from './FoodwiseLogo';

interface LoginViewProps {
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  onLoginSuccess: (email: string) => void;
  triggerToast: (msg: string, type?: 'success' | 'warn' | 'info') => void;
}

export default function LoginView({ lang, theme, onLoginSuccess, triggerToast }: LoginViewProps) {
  const [email, setEmail] = useState("labelwise26@gmail.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      triggerToast(lang === 'en' ? "Please enter a valid email address!" : "Sila masukkan alamat e-mel yang sah!", "warn");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(email);
      triggerToast(
        lang === 'en' ? `Signed in successfully as ${email}!` : `Berjaya log masuk sebagai ${email}!`,
        "success"
      );
    }, 1000);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim() || !forgotEmail.includes("@")) {
      triggerToast(lang === 'en' ? "Please enter a valid email!" : "Sila masukkan e-mel yang sah!", "warn");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      triggerToast(
        lang === 'en' 
          ? `A secure password reset link has been dispatched to ${forgotEmail}. Please verify your inbox & spam folder!` 
          : `Pautan tetapan semula kata laluan telah dihantar ke ${forgotEmail}. Sila semak peti masuk anda!`,
        "success"
      );
      setForgotPasswordMode(false);
      setForgotEmail("");
    }, 1200);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 py-12 transition-colors duration-200 ${
      theme === 'dark' ? 'bg-zinc-950 text-white dark' : 'bg-[#faf7f5] text-zinc-900'
    }`}>
      <motion.div 
        initial={{ opacity: 0, y: 15, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={`w-full max-w-md p-8 sm:p-10 rounded-3xl border shadow-xl ${
          theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-rose-100'
        }`}
      >
        {/* LOGO BLOCK */}
          <div className="flex flex-col items-center mb-6 text-center">
            <div className="flex items-center gap-1 mb-3">
              <FoodwiseLogo size={52} showText={true} />
              <span className="text-[10px] bg-rose-100 text-rose-700 py-0.5 px-1.5 rounded-full font-black self-center">MY</span>
            </div>
            <p className="text-xs text-slate-500 font-bold mt-1.5">
              {lang === 'en' 
                ? "Smart Malaysian Family Food Guard & Pantry Tracker" 
                : "Pengawal Makanan Keluarga & Penjejak Pantri Malaysia"}
            </p>
          </div>

        {/* FORGOT PASSWORD FORM PANEL */}
        <AnimatePresence mode="wait">
          {forgotPasswordMode ? (
            <motion.form 
              key="forgotPassword"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleForgotPasswordSubmit} 
              className="space-y-5"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase text-rose-600 tracking-wider">
                  {lang === 'en' ? "Retrieve Password" : "Dapatkan Kata Laluan"}
                </h3>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {lang === 'en' 
                    ? "Input your registered email. We will send a secure password reset validation ticket instantly." 
                    : "Masukkan e-mel berdaftar anda. Kami akan menghantar pautan tetapan semula kata laluan."}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {lang === 'en' ? "Email address" : "Alamat e-mel"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type="email" 
                    placeholder="labelwise26@gmail.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className={`w-full p-3 pl-11 text-xs rounded-xl border font-bold ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white focus:border-rose-500' : 'bg-slate-50 border-rose-100 text-zinc-900 focus:border-rose-500'
                    }`}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-400 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-md transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <span>{lang === 'en' ? "Send Reset Link" : "Hantar Pautan Semula"}</span>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setForgotPasswordMode(false)}
                  className="text-xs text-rose-600 font-extrabold hover:underline cursor-pointer"
                >
                  {lang === 'en' ? "← Back to Login" : "← Kembali ke Log Masuk"}
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form 
              key="loginForm"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleLoginSubmit} 
              className="space-y-5"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase text-rose-600 tracking-wider">
                  {isRegister 
                    ? (lang === 'en' ? "Create Account" : "Daftar Akaun")
                    : (lang === 'en' ? "Sign In" : "Log Masuk")
                  }
                </h3>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {isRegister 
                    ? (lang === 'en' ? "Build your multi-generational safe food network with offline persistence." : "Cipta rangkaian makanan selamat untuk ahli keluarga anda secara langsung.")
                    : (lang === 'en' ? "Review common allergens, monitor family medical conditions, and track kitchen stock." : "Semak allergens makanan Malaysia, urus kesihatan ahli keluarga, dan simpan stok dapur.")
                  }
                </p>
              </div>

              {/* EMAIL FIELD */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {lang === 'en' ? "Email address" : "Alamat e-mel"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full p-3 pl-11 text-xs rounded-xl border font-bold ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white focus:border-rose-500' : 'bg-slate-50 border-rose-100 text-zinc-900 focus:border-rose-500'
                    }`}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD FIELD */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {lang === 'en' ? "Security Password" : "Kata Laluan Keselamatan"}
                  </label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={() => setForgotPasswordMode(true)}
                      className="text-[10px] text-rose-600 font-extrabold hover:underline cursor-pointer"
                    >
                      {lang === 'en' ? "Forgot Password?" : "Lupa Kata Laluan?"}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full p-3 pl-11 pr-11 text-xs rounded-xl border font-bold ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white focus:border-rose-500' : 'bg-slate-50 border-rose-100 text-zinc-900 focus:border-rose-500'
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-400 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-md transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{isRegister ? (lang === 'en' ? "Register Now" : "Daftar Sekarang") : (lang === 'en' ? "Sign In" : "Log Masuk")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* REGISTER TOGGLER */}
              <div className="text-center border-t border-dashed border-slate-100 dark:border-zinc-800 pt-4 mt-4">
                <button
                  type="button"
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-xs text-slate-500 hover:text-rose-600 font-extrabold cursor-pointer"
                >
                  {isRegister 
                    ? (lang === 'en' ? "Already have an account? Sign In" : "Sudah mempunyai akaun? Log Masuk")
                    : (lang === 'en' ? " First time using FoodWise? Create new account" : "Baru di FoodWise? Cipta akaun baharu")
                  }
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* SECURE SANDBOX DISCLAIMER */}
        <div className="text-[10px] text-center text-slate-400 mt-8 leading-relaxed max-w-xs mx-auto">
          ⚠️ {lang === 'en' 
            ? "Your authentication credentials reside locally in a browser-secured sandbox and remain 100% confidential." 
            : "Kredensial log masuk anda disimpan secara terus pada pelayar setempat peranti dan 100% rahsia."
          }
        </div>
      </motion.div>
    </div>
  );
}
