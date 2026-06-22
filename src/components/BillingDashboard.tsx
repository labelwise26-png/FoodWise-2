import React, { useState } from 'react';
import { Check, ShieldCheck, Zap, Sparkles, CreditCard, RefreshCw, AlertCircle, ShoppingBag, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSubscription } from '../SubscriptionContext';

interface BillingDashboardProps {
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  triggerToast: (msg: string, type?: 'success' | 'warn' | 'info') => void;
  onClose?: () => void;
}

export const BillingDashboard: React.FC<BillingDashboardProps> = ({ lang, theme, triggerToast, onClose }) => {
  const subscription = useSubscription();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  const handleUpgrade = () => {
    setIsProcessing(true);
    setProcessingStep(1); // Connecting
    
    setTimeout(() => {
      setProcessingStep(2); // Authorizing payment
      setTimeout(() => {
        setProcessingStep(3); // Completing subscription
        setTimeout(async () => {
          await subscription.upgradeToPremium();
          setIsProcessing(false);
          setProcessingStep(0);
          triggerToast(
            lang === 'en' 
              ? "👑 Congratulations! Welcome to FoodWise Premium." 
              : "👑 Tahniah! Selamat datang ke Pelan Premium FoodWise.", 
            "success"
          );
        }, 1200);
      }, 1200);
    }, 1200);
  };

  const handleDowngrade = () => {
    subscription.setTier('free');
    triggerToast(
      lang === 'en' 
        ? "Downgraded to Free Tier successfully." 
        : "Berjaya diturunkan ke Pelan Percuma.", 
      "info"
    );
  };

  return (
    <div id="billing-view-container" className="space-y-8 max-w-4xl mx-auto">
      {/* Title Header with Close button if used as Modal */}
      <div className="flex items-center justify-between border-b pb-4 border-slate-200 dark:border-zinc-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-zinc-50 uppercase flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-rose-500" />
            {lang === 'en' ? "Subscription & Billing" : "Langganan & Pengebilan"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 font-bold">
            {lang === 'en' 
              ? "Unlock deep Malaysian ingredients checks & unlimited scans" 
              : "Buka analisis ramuan terperinci & imbasan tanpa had"}
          </p>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 dark:text-zinc-500 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Subscription Status Bar */}
      <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
        subscription.tier === 'premium'
          ? 'bg-gradient-to-r from-amber-500/10 via-purple-600/10 to-rose-600/10 border-purple-500/30'
          : 'bg-slate-50 dark:bg-zinc-900 border-rose-100 dark:border-zinc-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
              {lang === 'en' ? "Current Active Status:" : "Status Semasa:"}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-9px uppercase font-black tracking-wider ${
              subscription.tier === 'premium'
                ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-white shadow-xs'
                : 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60'
            }`}>
              {subscription.tier === 'premium' 
                ? (lang === 'en' ? "👑 Premium Plan" : "👑 Pelan Premium")
                : (lang === 'en' ? "Free Plan" : "Pelan Percuma")}
            </span>
          </div>
          <p className="text-sm font-extrabold text-slate-800 dark:text-zinc-200">
            {subscription.tier === 'premium'
              ? (lang === 'en' ? "Enjoying unlimited scans, sharing, and profiles. Thank you!" : "Menikmati imbasan, perkongsian, dan profil tanpa had. Terima kasih!")
              : (lang === 'en' ? "Upgrade to enable full Malaysian smart-camera coverage & team management." : "Naik taraf untuk akses penuh kamera pintar & pengurusan ahli.")}
          </p>
        </div>

        {subscription.tier === 'premium' && (
          <button
            onClick={handleDowngrade}
            className="text-[10px] font-black uppercase text-rose-500 hover:text-rose-600 cursor-pointer px-4 py-2 border border-rose-200 hover:border-rose-300 dark:border-zinc-800 dark:hover:border-zinc-700 rounded-xl transition-all"
          >
            {lang === 'en' ? "Cancel Premium" : "Batalkan Premium"}
          </button>
        )}
      </div>

      {/* Free Tier Consumption Progress Bars for anticipation */}
      {subscription.tier === 'free' && (
        <div className="p-6 rounded-3xl border border-rose-100/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-emerald-500" />
            {lang === 'en' ? "Free Tier Quotas & Usage Progress" : "Kuota & Penggunaan Pelan Percuma"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Scans Tracker */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-zinc-300">
                <span>{lang === 'en' ? "Barcode & OCR Camera Scans" : "Imbasan Barkod & OCR Kamera"}</span>
                <span className="font-extrabold text-rose-600">{subscription.scanCount} / 30</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-rose-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (subscription.scanCount / 30) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {lang === 'en' ? "Limit 30 scans total across receipt, barcode, ingredients, and products." : "Had 30 imbasan penuh merangkumi resit, kod bar, ramuan dan barangan."}
              </p>
            </div>

            {/* Sharing Tracker */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-zinc-300">
                <span>{lang === 'en' ? "Shared Caregiver Profiles" : "Profil Penjaga Dikongsi"}</span>
                <span className="font-extrabold text-rose-600">{subscription.sharedProfileIds.length} / 1</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-rose-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (subscription.sharedProfileIds.length / 1) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {lang === 'en' ? "Limit 1 shared read-only profile access link." : "Had 1 pautan perkongsian profil baca-sahaja."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Toggle Switch */}
      <div className="flex flex-col items-center justify-center space-y-4">
        <label className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">
          {lang === 'en' ? "Choose Your Billing Cycle:" : "Pilih Kitaran Pengebilan:"}
        </label>
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-full">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 sm:px-6 py-2 rounded-full text-xs font-black uppercase transition-all tracking-tight cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-700'
            }`}
          >
            {lang === 'en' ? "Monthly Billing" : "Pengebilan Bulanan"}
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 sm:px-6 py-2 rounded-full text-xs font-black uppercase transition-all tracking-tight cursor-pointer flex items-center gap-1 ${
              billingCycle === 'yearly'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-700'
            }`}
          >
            {lang === 'en' ? "Yearly Billing" : "Pengebilan Tahunan"}
            <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider scale-95 origin-left">
              -{lang === 'en' ? "35% OFF" : "Jimat 35%"}
            </span>
          </button>
        </div>
      </div>

      {/* Side-by-side Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* FREE PLAN CARD */}
        <div className={`p-6 sm:p-8 rounded-3xl border relative flex flex-col justify-between transition-all ${
          subscription.tier === 'free'
            ? 'bg-white dark:bg-zinc-900 border-rose-600 ring-2 ring-rose-600/30 shadow-md'
            : 'bg-slate-55/70 dark:bg-zinc-950/20 border-slate-200 dark:border-zinc-900'
        }`}>
          {subscription.tier === 'free' && (
            <div className="absolute -top-3.5 right-6 bg-rose-600 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase">
              {lang === 'en' ? "Active Plan" : "Pelan Aktif"}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-black text-slate-800 dark:text-zinc-100 uppercase tracking-tight">
                {lang === 'en' ? "Basic Free Plan" : "Pelan Percuma Asas"}
              </h3>
              <p className="text-xs text-slate-400 font-bold uppercase">
                {lang === 'en' ? "Humble family safeguards" : "Perlindungan keluarga asas"}
              </p>
            </div>

            <div className="py-2">
              <span className="text-3xl font-black text-slate-900 dark:text-zinc-50">RM 0.00</span>
              <span className="text-xs text-slate-400 font-semibold lowercase ml-1">/ {lang === 'en' ? "forever" : "selamanya"}</span>
            </div>

            <ul className="space-y-3 pt-3 border-t border-slate-100 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-300 font-semibold">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{lang === 'en' ? "Manage up to 5 Family Profiles" : "Urus sehingga 5 Profil Keluarga"}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{lang === 'en' ? "30 Total Camera Scanner Room clicks" : "30 Jumlah imbasan Bilik Kamera"}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{lang === 'en' ? "1 Shared read-only sync link" : "1 Pautan perkongsian baca-sahaja"}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{lang === 'en' ? "Bilingual Malay/English OCR Parser" : "Tafsiran OCR Dwibahasa Melayu/Inggeris"}</span>
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <button
              disabled
              className="w-full text-center py-3 rounded-2xl text-xs font-black uppercase tracking-tight border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-slate-400 dark:text-zinc-500"
            >
              {subscription.tier === 'free' 
                ? (lang === 'en' ? "Current Free Allocation" : "Peruntukan Percuma Semasa")
                : (lang === 'en' ? "Basic Tier Active Only" : "Peruntukan Percuma Asas")}
            </button>
          </div>
        </div>

        {/* PREMIUM PLAN CARD */}
        <div className={`p-6 sm:p-8 rounded-3xl border relative flex flex-col justify-between transition-all bg-slate-900 dark:bg-zinc-950 border-purple-500 shadow-xl overflow-hidden`}>
          {/* Subtle glowing radial background inside Premium card for extremely polished look, high accessibility contrast is maintained */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.15),transparent)] pointer-events-none" />
          
          <div className="absolute top-4 right-4 bg-gradient-to-r from-amber-500 to-purple-600 text-white px-3.5 py-1 rounded-full text-[8px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs">
            <Sparkles className="w-3 h-3 text-white fill-white animate-spin-slow" />
            {lang === 'en' ? "RECOMMENDED" : "TERBAIK"}
          </div>

          <div className="space-y-6 relative z-10">
            <div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-1.5">
                <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                {lang === 'en' ? "👑 Ultimate Premium" : "👑 Pelan Premium Mutlak"}
              </h3>
              <p className="text-xs text-purple-300 font-extrabold uppercase">
                {lang === 'en' ? "Infinite Malaysian Health Protection" : "Perlindungan Kesihatan Tanpa Had"}
              </p>
            </div>

            <div className="py-2">
              <span className="text-4xl font-black text-zinc-50">
                {billingCycle === 'monthly' ? "RM 12.99" : "RM 99.99"}
              </span>
              <span className="text-xs text-purple-300 font-bold uppercase ml-1.5 tracking-tight border-b border-purple-800/40 pb-0.5">
                / {billingCycle === 'monthly' ? (lang === 'en' ? "month" : "bulan") : (lang === 'en' ? "year" : "tahun")}
              </span>
              {billingCycle === 'yearly' && (
                <div className="text-[10px] text-amber-400 font-bold mt-1.5 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  {lang === 'en' ? "Save RM 55+ annually (More than 35% discount)" : "Jimat RM 55+ setahun (Diskaun lebih 35%)"}
                </div>
              )}
            </div>

            <ul className="space-y-3 pt-3 border-t border-zinc-800 text-xs text-zinc-200 font-semibold">
              <li className="flex items-start gap-2.5 text-zinc-200">
                <Check className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">{lang === 'en' ? "Unlimited Profiles" : "Profil Tanpa Had"}</strong>: {lang === 'en' ? "Register your entire extended family" : "Daftar seluruh keluarga besar anda"}
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-zinc-200">
                <Check className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">{lang === 'en' ? "Unlimited OCR Scans" : "Imbasan OCR Tanpa Had"}</strong>: {lang === 'en' ? "Enjoy zero limitations on receipt, product and ingredients scans" : "Tiada sekatan imbasan resit, barangan dan ramuan"}
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-zinc-200">
                <Check className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">{lang === 'en' ? "Unlimited Share Links" : "Perkongsian Tanpa Had"}</strong>: {lang === 'en' ? "Sync profiles with unlimited doctors and local caregivers" : "Hubungkan profil dengan ramai doktor dan penjaga"}
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-zinc-200">
                <Check className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">{lang === 'en' ? "Instant AI Expert Advice" : "Pakar Pemakanan AI Segera"}</strong>: {lang === 'en' ? "Leverage ultra-fast OpenAI Vision/GPT-4o scanning" : "Guna fungsi pengecaman pantas OpenAI Vision/GPT-4o"}
                </span>
              </li>
            </ul>
          </div>

          <div className="pt-8 relative z-10">
            {subscription.tier === 'premium' ? (
              <button
                disabled
                className="w-full text-center py-4 rounded-2xl text-xs font-black uppercase tracking-tight bg-gradient-to-r from-amber-500 to-purple-600 text-white shadow-md cursor-default flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4.5 h-4.5 text-white" />
                {lang === 'en' ? "Premium Access Activated" : "Akses Premium Sudah Aktif"}
              </button>
            ) : (
              <button
                onClick={handleUpgrade}
                className="w-full text-center py-4 rounded-2xl text-xs font-black uppercase tracking-tight bg-rose-600 text-white hover:bg-rose-500 cursor-pointer shadow-md transition-all active:scale-98/100 hover:shadow-lg flex items-center justify-center gap-1.5 focus:ring-4 focus:ring-rose-600/30"
              >
                <CreditCard className="w-4.5 h-4.5 text-white animate-pulse" />
                {lang === 'en' ? "Upgrade To Premium Now" : "Naik Taraf Ke Premium Sekarang"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Simulated High-Contrast Payment Processing Modal overlay inside Billing view on purchase */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-slate-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center space-y-6 relative"
            >
              <div className="relative mx-auto w-16 h-16 flex items-center justify-center bg-purple-600/10 rounded-full border border-purple-500/20">
                <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  {lang === 'en' ? "Processing Upgrade" : "Memproses Penaiktarafan"}
                </h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  {lang === 'en' ? "Simulated Payment Gateway Service" : "Simulasi Gerbang Pembayaran Kad"}
                </p>
              </div>

              {/* Progress Stepper for visual feedback */}
              <div className="space-y-4 max-w-xs mx-auto text-left text-xs text-slate-300 font-bold">
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${processingStep >= 1 ? 'bg-amber-400 animate-ping' : 'bg-zinc-700'}`} />
                  <span className={processingStep >= 1 ? 'text-white font-black' : 'text-slate-500'}>
                    {lang === 'en' ? "1. Connecting to Visa/Mastercard portal..." : "1. Menghubungi sistem Visa/Mastercard..."}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${processingStep >= 2 ? 'bg-purple-500 animate-ping' : 'bg-zinc-700'}`} />
                  <span className={processingStep >= 2 ? 'text-white font-black' : 'text-slate-500'}>
                    {lang === 'en' ? "2. Authorizing Ringgit RM bank settlement..." : "2. Melakukan pengesahan baki Ringgit..."}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${processingStep >= 3 ? 'bg-emerald-500 animate-ping' : 'bg-zinc-700'}`} />
                  <span className={processingStep >= 3 ? 'text-white font-black' : 'text-slate-500'}>
                    {lang === 'en' ? "3. Activating Premium cloud sync licenses..." : "3. Membuka lesen pelan Premium..."}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[10px] text-slate-500">
                  {lang === 'en' ? "No real money is charged. This is a local sandbox payment routing." : "Tiada bayaran sebenar dikenakan. Ini adalah simulasi transaksi bilik ujian."}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
