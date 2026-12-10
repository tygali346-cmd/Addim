import React, { useEffect, useRef, useState } from 'react';
import {
  signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, type User
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useLocale } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Loader2, Mail, Lock, User as UserIcon } from 'lucide-react';

export function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { refreshProfile } = useAuth();
  const { tr, language } = useLocale();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) dialog.showModal();
    if (!isOpen) {
      setPassword('');
      setError(null);
      setNotice(null);
    }
    return () => { if (dialog?.open) dialog.close(); };
  }, [isOpen]);

  if (!isOpen) return null;

  const initializeProfile = async (user: User, name?: string) => {
    const { db, doc, getDoc, setDoc, serverTimestamp } = await import('../lib/firestore');
    const profileRef = doc(db, 'users', user.uid);
    const profile = await getDoc(profileRef);
    if (!profile.exists() && user.email) {
      await setDoc(profileRef, {
        uid: user.uid,
        email: user.email,
        displayName: (name?.trim() || user.displayName?.trim() || tr('İstifadəçi', 'User')).slice(0, 120),
        createdAt: serverTimestamp(),
      });
    }
    await refreshProfile(user);
  };

  const handleGoogleSignIn = async () => {
    setLoading(true); setError(null); setNotice(null);
    try {
      auth.languageCode = language;
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      await initializeProfile(result.user);
      onClose();
    } catch {
      setError(tr('Google ilə giriş tamamlanmadı. Bir qədər sonra yenidən cəhd edin.', 'Could not sign in with Google. Please try again shortly.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true); setError(null); setNotice(null);
    try {
      const address = email.trim();
      const result = isLogin
        ? await signInWithEmailAndPassword(auth, address, password)
        : await createUserWithEmailAndPassword(auth, address, password);
      await initializeProfile(result.user, isLogin ? undefined : displayName);
      if (!isLogin) {
        // Account recovery can be retried from the profile if delivery fails.
        auth.languageCode = language;
        try { await sendEmailVerification(result.user); } catch { /* Provider delivery was not confirmed. */ }
      }
      onClose();
    } catch {
      setError(isLogin
        ? tr('Giriş alınmadı. E-poçt və şifrəni yoxlayın və ya şifrəni bərpa edin.', 'Sign-in failed. Check your email and password or reset your password.')
        : tr('Qeydiyyat tamamlanmadı. Daxil etdiyiniz məlumatları yoxlayın.', 'Could not create an account. Check the information you entered.'));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError(tr('Şifrəni bərpa etmək üçün e-poçt ünvanını daxil edin.', 'Enter your email address to reset your password.'));
      return;
    }
    setLoading(true); setError(null); setNotice(null);
    auth.languageCode = language;
    try { await sendPasswordResetEmail(auth, address); } catch { /* Keep the same message for all addresses. */ }
    setNotice(tr('Ünvan hesabla bağlıdırsa, şifrəni bərpa etmək üçün məktub ala bilərsiniz.', 'If this address is linked to an account, you may receive a password reset email.'));
    setLoading(false);
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="addim-auth-title" onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="max-h-[90vh] w-[calc(100%_-_2rem)] max-w-md m-auto p-0 bg-transparent overflow-auto text-white backdrop:bg-navy/70 backdrop:backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card-dense w-full max-w-md relative"
      >
        <button
          type="button" aria-label={tr("Bağla", "Close")}
          onClick={onClose}
          className="absolute top-2 right-2 min-h-11 min-w-11 text-muted-blue hover:text-white"
        >
          ✕
        </button>

        <div className="text-center mb-8">
          <h2 id="addim-auth-title" className="text-2xl font-black text-white italic uppercase tracking-tight">
            {isLogin ? tr('Xoş Gəlmisiniz', 'Welcome') : tr('Qeydiyyat', 'Create an account')}
          </h2>
          <p className="text-sm text-muted-blue mt-1">
            {isLogin ? tr('Hesabınıza daxil olun', 'Sign in to your account') : tr('Platformaya qoşulun', 'Join the platform')}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs">
            {error}
          </div>
        )}

        {notice && <p role="status" className="mb-4 text-sm text-teal">{notice}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label htmlFor="addim-name" className="label-xs">{tr('Ad Soyad', 'Full name')}</label>
              <div className="relative">
                <input 
                  id="addim-name" type="text" autoComplete="name" maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="input-field-dense w-full pl-10" 
                  required 
                />
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal" />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="addim-email" className="label-xs">{tr('E-poçt', 'Email')}</label>
            <div className="relative">
              <input 
                id="addim-email" type="email" autoComplete="email" maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field-dense w-full pl-10" 
                required 
              />
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal" />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="addim-password" className="label-xs">{tr('Şifrə', 'Password')}</label>
            <div className="relative">
              <input 
                id="addim-password" type="password" autoComplete={isLogin ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field-dense w-full pl-10" 
                required 
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal" />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary-dense w-full py-3 mt-4 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isLogin ? tr('Daxil Ol', 'Sign in') : tr('Qeydiyyatdan Keç', 'Sign up'))}
          </button>
        </form>

        {isLogin && (
          <button type="button" onClick={handlePasswordReset} disabled={loading} className="min-h-11 text-teal underline text-sm">
            {tr('Şifrəni unutmusunuz?', 'Forgot your password?')}
          </button>
        )}
        <div className="mt-6">
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-teal/10"></div></div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest"><span className="bg-navy px-2 text-muted-blue">{tr('Və ya', 'Or')}</span></div>
          </div>

          <button 
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 bg-white/5 border border-white/10 rounded-md text-xs font-bold hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {tr('Google ilə davam et', 'Continue with Google')}
          </button>
        </div>

        <p className="mt-6 text-center text-[11px] text-muted-blue">
          {isLogin ? tr('Hesabınız yoxdur?', 'Do not have an account?') : tr('Artıq hesabınız var?', 'Already have an account?')}
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(null); setNotice(null); }}
            className="ml-2 text-teal font-black uppercase hover:underline"
          >
            {isLogin ? tr('Qeydiyyat', 'Create an account') : tr('Daxil Ol', 'Sign in')}
          </button>
        </p>
      </motion.div>
    </dialog>
  );
}
