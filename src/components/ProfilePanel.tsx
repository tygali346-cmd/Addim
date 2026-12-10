import React, { useState, useEffect } from 'react';
import { useLocale } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { sendEmailVerification } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { triggerToast } from '../lib/toast';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Loader2, 
  LogOut, 
  User as UserIcon, 
  MapPin, 
  AlignLeft, 
  Trophy,
  Award,
  Star,
  TrendingUp,
  Sparkles,
  CheckCircle,
  X,
  ThumbsUp,
  ThumbsDown,
  Send,
  MessageSquare
} from 'lucide-react';

interface LevelDetails {
  level: number;
  title: string;
  titleEn: string;
  nextXp: number;
  prevXp: number;
  percent: number;
}

export function getLevelDetails(xp: number): LevelDetails {
  if (xp < 100) {
    return { level: 1, title: 'Yeni Başlayan', titleEn: 'Beginner', nextXp: 100, prevXp: 0, percent: (xp / 100) * 100 };
  } else if (xp < 250) {
    return { level: 2, title: 'Fəal Könüllü', titleEn: 'Active volunteer', nextXp: 250, prevXp: 100, percent: ((xp - 100) / 150) * 100 };
  } else if (xp < 500) {
    return { level: 3, title: 'Təcrübəli Bələdçi', titleEn: 'Experienced guide', nextXp: 500, prevXp: 250, percent: ((xp - 250) / 250) * 100 };
  } else if (xp < 1000) {
    return { level: 4, title: 'Ustad Bələdçi', titleEn: 'Senior guide', nextXp: 1000, prevXp: 500, percent: ((xp - 500) / 500) * 100 };
  } else {
    return { level: 5, title: 'Əfsanəvi Könüllü', titleEn: 'Volunteer champion', nextXp: 1000, prevXp: 1000, percent: 100 };
  }
}

const ALL_BADGES = [
  { id: 'onboarding', title: 'İşə Başlama', titleEn: 'Getting started', desc: 'Könüllülük tanışlığını tamamladınız', descEn: 'Complete the volunteer orientation', icon: '🎯', color: 'border-teal/30 bg-teal/5 text-teal text-teal-accent' },
  { id: 'first_verify', title: 'İlk Bələdçi', titleEn: 'First guide', desc: 'Əlçatanlıq müşahidəsi qeyd etdiniz', descEn: 'You recorded an accessibility observation', icon: '🔍', color: 'border-orange/30 bg-orange/5 text-orange' },
  { id: 'defender', title: 'Müdafiəçi', titleEn: 'Advocate', desc: 'Üç və ya daha çox məkan müşahidəsi qeyd etdiniz', descEn: 'You logged three or more place observations', icon: '🛡️', color: 'border-purple-500/30 bg-purple-500/5 text-purple-400' },
  { id: 'master', title: 'Ustad Könüllü', titleEn: 'Senior volunteer', desc: 'Səkkiz və ya daha çox məkan müşahidəsi qeyd etdiniz', descEn: 'You logged eight or more place observations', icon: '👑', color: 'border-yellow/30 bg-yellow/5 text-yellow' }
];

const INITIAL_MISSIONS = [
  { id: 'mission_1', title: 'Avtobus dayanacağının testi', titleEn: 'Check a bus stop', xp: 100, desc: 'Yaxın avtobus dayanacağının rampası barədə xəritədəki qeydə baxın.', descEn: 'Check ramp details for a nearby bus stop on the map.' },
  { id: 'mission_2', title: 'Təhsil müəssisəsi əlçatımlılığı', titleEn: 'Check access at a school', xp: 120, desc: 'Filiallardan birində liftdən istifadə imkanlarını bələdçiyə əsasən qiymətləndirin.', descEn: 'Use the guide to assess elevator access at an educational venue.' },
  { id: 'mission_3', title: 'Davranış Qanunnamə sualları', titleEn: 'Respectful communication quiz', xp: 80, desc: 'Əlilliyi olan şəxslərlə düzgün və nəzakətli rəftar suallarını uğurla tamamlayın.', descEn: 'Answer questions about interacting respectfully with people with disabilities.' }
];

export function ProfilePanel() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { tr, language, formatDate, formatNumber } = useLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [loading, setLoading] = useState(false);

  // Volunteer stats states
  const [xp, setXp] = useState(profile?.xp || 0);
  const [badges, setBadges] = useState<string[]>(profile?.badges || []);
  const [verifiedCount, setVerifiedCount] = useState(profile?.verifiedCount || 0);
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // App Feedback system
  const [appFeedbackList, setAppFeedbackList] = useState<any[]>([]);
  const [feedbackType, setFeedbackType] = useState<'positive' | 'negative'>('positive');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackLoadError, setFeedbackLoadError] = useState(false);
  const [emailStatus, setEmailStatus] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailVerified, setEmailVerified] = useState(user?.emailVerified ?? false);
  const feedbackUserId = user?.uid;

  useEffect(() => {
    setEmailStatus('');
    setEmailVerified(user?.emailVerified ?? false);
  }, [user?.uid, user?.emailVerified]);


  useEffect(() => {
    setAppFeedbackList([]);
    setFeedbackLoadError(false);
    if (!feedbackUserId) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const fail = () => { if (active) setFeedbackLoadError(true); };
    void import('../lib/firestore').then(({ db, query, collection, where, limit, onSnapshot }) => {
      if (!active) return;
      const ownFeedback = query(collection(db, 'app_feedback'), where('userId', '==', feedbackUserId), limit(30));
      unsubscribe = onSnapshot(ownFeedback, snapshot => {
        if (!active) return;
        const list = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
        list.sort((a: any, b: any) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setAppFeedbackList(list);
      }, fail);
    }).catch(fail);
    return () => { active = false; unsubscribe?.(); };
  }, [feedbackUserId]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !feedbackComment.trim() || feedbackComment.trim().length > 1000) return;
    setSubmittingFeedback(true);
    try {
      const { db, addDoc, collection, serverTimestamp } = await import('../lib/firestore');
      await addDoc(collection(db, 'app_feedback'), {
        userId: user.uid,
        userName: (profile?.displayName || user.displayName || tr(tr("Anonim", "Anonymous"), "Anonymous")).slice(0, 120),
        type: feedbackType,
        comment: feedbackComment.trim(),
        createdAt: serverTimestamp()
      });
      setFeedbackComment('');
      triggerToast(tr("Geridönüşünüz uğurla göndərildi! Təşəkkür edirik. 🙌", "Your feedback was sent. Thank you."), "success", tr("Geridönüş", "Feedback"));
    } catch {
      triggerToast(tr("Geridönüş göndərilərkən xəta baş verdi.", "Could not send your feedback."), "info", tr("Xəta", "Error"));
    } finally {
      setSubmittingFeedback(false);
    }
  };

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setBio(profile.bio || '');
      setLocation(profile.location || '');
      setXp(profile.xp || 0);
      setBadges(profile.badges || []);
      setVerifiedCount(profile.verifiedCount || 0);
      setCompletedMissions(profile.completedMissions || []);
    } else {
      // Local storage fallback for seamless playability
      try {
        const stored = localStorage.getItem('accessbaku_local_volunteer_stats');
        if (stored) {
          const parsed = JSON.parse(stored);
          setXp(parsed.xp || 0);
          setBadges(parsed.badges || []);
          setVerifiedCount(parsed.verifiedCount || 0);
          setCompletedMissions(parsed.completedMissions || []);
        }
      } catch (err) {
        console.error(err);
      }
    }
  }, [profile]);

  if (!user) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { db, doc, updateDoc, serverTimestamp } = await import('../lib/firestore');
      const userRef = doc(db, 'users', user.uid);
      const updates = {
        displayName: displayName.trim(),
        bio: bio.trim(),
        location: location.trim(),
        updatedAt: serverTimestamp(),
      };
      if (!updates.displayName || updates.displayName.length > 120 || updates.bio.length > 500 || updates.location.length > 160) {
        triggerToast(tr("Profil sahələrini və mətn uzunluğunu yoxlayın.", "Check your profile fields and their lengths."), "info", tr("Profil", "Profile"));
        return;
      }
      await updateDoc(userRef, updates);
      await refreshProfile();
      setIsEditing(false);
    } catch {
      triggerToast(tr("Profil yadda saxlanmadı. Yenidən cəhd edin.", "Could not save your profile. Try again."), "info", tr("Profil", "Profile"));
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteMission = async (missionId: string, missionXp: number, title: string) => {
    const newXp = xp + missionXp;
    setXp(newXp);
    
    const nextCompleted = [...completedMissions, missionId];
    setCompletedMissions(nextCompleted);

    const earnedBadges = [...badges];
    let newBadge = false;

    // Award onboarding badge upon answering behavior mission
    if (missionId === 'mission_3' && !earnedBadges.includes('onboarding')) {
      earnedBadges.push('onboarding');
      newBadge = true;
    }

    // Award first verify badge upon submitting verification mission
    if ((missionId === 'mission_1' || missionId === 'mission_2') && !earnedBadges.includes('first_verify')) {
      earnedBadges.push('first_verify');
      newBadge = true;
    }

    // Award defender badge if 2 missions are completed and they have first_verify
    if (nextCompleted.length >= 2 && !earnedBadges.includes('defender')) {
      earnedBadges.push('defender');
      newBadge = true;
    }

    // Award master badge if all 3 missions are completed
    if (nextCompleted.length === 3 && !earnedBadges.includes('master')) {
      earnedBadges.push('master');
      newBadge = true;
    }

    setBadges(earnedBadges);

    if (user) {
      try {
        const { db, doc, updateDoc } = await import('../lib/firestore');
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
          xp: newXp,
          badges: earnedBadges,
          completedMissions: nextCompleted
        });
        await refreshProfile();
      } catch (err) {
        console.error("Firestore update points issue:", err);
      }
    } else {
      try {
        const payload = {
          xp: newXp,
          badges: earnedBadges,
          verifiedCount,
          completedMissions: nextCompleted
        };
        localStorage.setItem('accessbaku_local_volunteer_stats', JSON.stringify(payload));
      } catch (err) {
        console.error(err);
      }
    }

    setToastMsg(tr(`${title} tapşırığı bitirildi. +${formatNumber(missionXp)} XP.`, `Completed: ${title}. +${formatNumber(missionXp)} XP.`));
    if (newBadge) {
      setTimeout(() => {
        setToastMsg(tr("Yeni nailiyyət nişanı açıldı! 🎉", "New achievement badge unlocked! 🎉"));
      }, 2100);
    }
  };

  const lvlDetails = getLevelDetails(xp);

  return (
    <div className="space-y-6 relative pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black italic uppercase tracking-tight">{tr('İstifadəçi Profili', 'Your profile')}</h2>
          <p className="text-sm text-muted-blue">{tr('Şəxsi məlumatlarınızı idarə edin', 'Manage your personal information')}</p>
        </div>
        <button 
          onClick={() => signOut()}
          className="flex items-center gap-2 px-4 py-2 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors text-xs font-bold uppercase tracking-widest"
        >
          <LogOut className="w-4 h-4" />
          {tr('Çıxış', 'Sign out')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-dense flex flex-col items-center text-center p-8">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-teal to-orange flex items-center justify-center text-white mb-4 shadow-xl shadow-teal/20 relative">
             <UserIcon className="w-10 h-10" />
             <div className="absolute bottom-1 right-1 w-6 h-6 bg-navy rounded-full border-2 border-teal flex items-center justify-center">
                <div className="w-2 h-2 bg-teal rounded-full animate-pulse" />
             </div>
          </div>
          <h3 className="text-xl font-bold">{profile?.displayName || tr(tr("Adsız İstifadəçi", "Unnamed user"), "Unnamed user")}</h3>
          <p className="text-xs text-muted-blue mt-1">{user.email}</p>
          
          <p className="mt-3 text-sm text-muted-blue">{emailVerified ? tr(tr("E-poçt təsdiqlənib", "Email verified"), "Email verified") : tr(tr("E-poçt təsdiqlənməyib", "Email is not verified"), "Email is not verified")}</p>
          {!emailVerified && user.email && (
            <div className="mt-2 flex flex-col items-center">
              <button type="button" disabled={sendingEmail} onClick={async () => {
                setSendingEmail(true);
                try {
                  await user.reload();
                  setEmailVerified(user.emailVerified);
                  if (user.emailVerified) {
                    setEmailStatus(tr(tr("E-poçt təsdiqləndi.", "Email verified."), "Email verified."));
                  } else {
                    auth.languageCode = language;
                    await sendEmailVerification(user);
                    setEmailStatus(tr(tr("Təsdiq məktubu göndərildi. Gələnlər qutusuna baxın.", "Verification email sent. Check your inbox."), "Verification email sent. Check your inbox."));
                  }
                } catch {
                  setEmailStatus(tr(tr("E-poçt təsdiqi tamamlanmadı. Bir qədər sonra yenidən cəhd edin.", "Could not verify the email. Try again shortly."), "Could not verify the email. Try again shortly."));
                } finally {
                  setSendingEmail(false);
                }
              }} className="min-h-11 text-sm text-teal underline">{tr('E-poçt təsdiqini yoxla və ya göndər', 'Check or resend verification email')}</button>
              {emailStatus && <p role="status" className="text-sm text-muted-blue">{emailStatus}</p>}
            </div>
          )}
        </div>

        <div className="md:col-span-2 card-dense">
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="profile-name" className="label-xs">{tr('Görünən Ad', 'Display name')}</label>
                <div className="relative">
                  <input 
                    type="text" 
                    id="profile-name" value={displayName} maxLength={120}
                    onChange={(e) => setDisplayName(e.target.value)}
                    disabled={!isEditing}
                    className="input-field-dense w-full pl-10 disabled:opacity-50"
                  />
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal" />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="profile-location" className="label-xs">{tr('Məkan', 'Location')}</label>
                <div className="relative">
                  <input 
                    type="text" 
                    id="profile-location" value={location} maxLength={160}
                    onChange={(e) => setLocation(e.target.value)}
                    disabled={!isEditing}
                    className="input-field-dense w-full pl-10 disabled:opacity-50"
                    placeholder={tr("Məs: Bakı, Azərbaycan", "Example: Baku, Azerbaijan")}
                  />
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teal" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-bio" className="label-xs">{tr('Bioqrafiya', 'About you')}</label>
              <div className="relative">
                <textarea 
                  id="profile-bio" value={bio} maxLength={500}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={!isEditing}
                  rows={4}
                  className="input-field-dense w-full pl-10 resize-none disabled:opacity-50"
                  placeholder={tr("Özünüz haqqında qısa məlumat...", "A few words about yourself...")}
                />
                <AlignLeft className="absolute left-3 top-3 w-4 h-4 text-teal" />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              {isEditing ? (
                <>
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn-primary-dense flex-grow flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : tr(tr("Yadda Saxla", "Save changes"), "Save changes")}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                        setIsEditing(false);
                        setDisplayName(profile?.displayName || '');
                        setBio(profile?.bio || '');
                        setLocation(profile?.location || '');
                    }}
                    className="px-6 py-2 border border-teal/20 rounded-md text-xs font-bold uppercase tracking-widest hover:bg-white/5"
                  >
                    {tr('Ləğv Et', 'Cancel')}
                  </button>
                </>
              ) : (
                <button 
                  type="button" 
                  onClick={() => setIsEditing(true)}
                  className="btn-primary-dense w-full"
                >
                  {tr('Məlumatları Yenilə', 'Edit profile')}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Volunteer achievements and points */}
      <div className="pt-8 border-t border-teal/10 mt-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-teal/10 border border-teal/30 flex items-center justify-center text-teal shadow-[0_0_15px_rgba(45,212,191,0.1)]">
            <Trophy className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-black italic uppercase tracking-tight">{tr('Könüllülük Nailiyyətləri', 'Volunteer achievements')}</h3>
            <p className="text-xs text-muted-blue">{tr('Əlçatımlılıq fəaliyyətiniz, qazandığınız ballar və bədclər', 'Your accessibility activity, earned points and badges')}</p>
          </div>
        </div>

        {/* Level & Points Dashboard Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-4 card-dense bg-gradient-to-br from-navy-light to-teal/10 flex flex-col justify-between p-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-teal">{tr('Cari Reytinq Rütbəniz', 'Your current rank')}</span>
                <h4 className="text-xl font-black mt-1 text-white uppercase italic leading-tight">{tr(lvlDetails.title, lvlDetails.titleEn)}</h4>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-teal border border-teal/30 flex items-center justify-center text-navy font-black text-xs font-exo italic tracking-tighter shrink-0">
                {tr("Səviyyə", "Level")} {formatNumber(lvlDetails.level)}
              </div>
            </div>

            <div className="mt-8 space-y-2">
              <div className="flex justify-between text-xs font-bold text-white-soft">
                <span className="text-teal font-black text-sm">{formatNumber(xp)} XP</span>
                {lvlDetails.level < 5 ? (
                  <span className="text-[10px] text-muted-blue uppercase">{tr("Növbəti", "Next")}: {formatNumber(lvlDetails.nextXp)} XP</span>
                ) : (
                  <span className="text-yellow font-black text-[10px] uppercase">{tr('Maksimum Səviyyə 🎉', 'Highest level 🎉')}</span>
                )}
              </div>
              <div className="w-full bg-navy/50 h-3 rounded-full border border-white/5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-teal to-orange rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${lvlDetails.percent}%` }}
                />
              </div>
              <p className="text-[9px] text-muted-blue uppercase tracking-widest text-right mt-1">
                {lvlDetails.level < 5 ? tr(`Növbəti rütbəyə ${formatNumber(lvlDetails.nextXp - xp)} XP qalıb`, `${formatNumber(lvlDetails.nextXp - xp)} XP to the next rank`) : tr(tr("Siz platformanın əlçatımlılıq qəhrəmanısınız!", "You reached the highest level."), "You reached the highest level.")}
              </p>
            </div>
          </div>

          {/* Badges Display Column */}
          <div className="lg:col-span-8 card-dense p-6">
            <h4 className="text-xs font-black uppercase tracking-widest text-teal mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-orange" /> {tr('Sizin Könüllülük Nişanlarınız', 'Your volunteer badges')}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {ALL_BADGES.map((badge) => {
                const isEarned = badges.includes(badge.id);
                return (
                  <div 
                    key={badge.id} 
                    className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center relative group transition-all duration-300 ${
                      isEarned 
                        ? `${badge.color} scale-100 hover:scale-105 shadow-lg shadow-teal/5` 
                        : 'border-white/5 bg-navy/40 opacity-30 grayscale'
                    }`}
                  >
                    <div className="text-3xl mb-2 group-hover:scale-125 transition-transform">{badge.icon}</div>
                    <div className="text-xs font-black uppercase tracking-tight text-white mb-1 leading-none">{tr(badge.title, badge.titleEn)}</div>
                    <div className="text-[8px] text-muted-blue leading-tight uppercase px-1">{tr(badge.desc, badge.descEn)}</div>
                    
                    {isEarned && (
                      <div className="absolute top-1 right-1 w-4.5 h-4.5 bg-teal text-navy rounded-full flex items-center justify-center text-[10px] font-black">
                        ✓
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Missions Section */}
        <div className="card border border-teal/10">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <div>
              <h4 className="text-sm font-black uppercase tracking-widest text-orange flex items-center gap-2">
                <Star className="w-4 h-4 animate-spin-slow" /> {tr('Cari Könüllü Missiyaları', 'Current volunteer tasks')}
              </h4>
              <p className="text-[10px] text-muted-blue uppercase tracking-wider mt-1">{tr('Könüllülük irəliləyişini qeyd etmək üçün tapşırıqları tamamla.', 'Complete tasks to track your volunteer progress.')}</p>
            </div>
            <div className="px-4 py-2 bg-teal/10 border border-teal/20 rounded-xl text-xs font-bold text-teal flex items-center gap-2 self-start sm:self-auto">
              <TrendingUp className="w-4 h-4" /> {tr('Qeyd etdiyin məkanlar:', 'Places you reported:')} <span className="font-exo font-black text-sm">{formatNumber(verifiedCount)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INITIAL_MISSIONS.map((mission) => {
              const isCompleted = completedMissions.includes(mission.id);
              return (
                <div 
                  key={mission.id} 
                  className={`p-5 rounded-2xl border flex flex-col justify-between transition-all duration-300 ${
                    isCompleted 
                      ? 'border-teal/20 bg-teal/5 opacity-80 shadow-inner' 
                      : 'border-white/5 bg-navy-lighter/20 hover:border-orange/20 hover:bg-navy-lighter/30'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <h5 className="text-sm font-black text-white uppercase tracking-tight leading-snug">{tr(mission.title, mission.titleEn)}</h5>
                      <span className={`text-[10px] shrink-0 font-black px-2 py-0.5 rounded-full ${
                        isCompleted ? 'bg-teal/20 text-teal border border-teal/30' : 'bg-orange/20 text-orange border border-orange/30'
                      }`}>
                        +{formatNumber(mission.xp)} XP
                      </span>
                    </div>
                    <p className="text-xs text-muted-blue leading-relaxed mb-6">{tr(mission.desc, mission.descEn)}</p>
                  </div>

                  {isCompleted ? (
                    <div className="w-full py-2 border border-teal/20 bg-teal/5 rounded-xl text-teal text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal" /> {tr('TAMAMLANDI', 'Completed')}
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleCompleteMission(mission.id, mission.xp, tr(mission.title, mission.titleEn))}
                      className="w-full py-2.5 bg-orange hover:bg-orange/90 active:scale-95 text-navy font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-orange/15 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> {tr('MİSSİYANI TAMAMLA', 'Complete task')}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Notification Simulator Section - Perfect for live demos */}
        <div className="card mt-6 border border-orange/15 bg-navy/40 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-orange/10 border border-orange/30 flex items-center justify-center text-orange shrink-0">
              <Sparkles className="w-4 h-4 text-orange" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-orange flex items-center gap-1.5 leading-none">
                {tr('BİLDİRİŞ SİMULYASİYASI (TƏQDİMAT ÜÇÜN)', 'Sample notifications (demo)')}
              </span>
              <p className="text-[9px] text-muted-blue font-bold uppercase tracking-wider mt-1">{tr('Nümunə bildirişləri sına; bunlar canlı hadisələr deyil.', 'Try example alerts; they are not live events.')}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => triggerToast(tr("Nümunə: Bakı Dövlət Universiteti barədə yeni əlçatanlıq müşahidəsi. +30 XP", "Sample alert: a new accessibility observation is available for Baku State University. +30 XP"), "success", tr("Nümunə məkan yeniliyi", "Sample place update"))}
              className="p-3 bg-teal/10 hover:bg-teal/20 text-teal border border-teal/20 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all hover:scale-[1.02] active:scale-95 text-center flex flex-col items-center justify-center gap-1"
            >
              <span className="text-lg">📍</span>
              {tr('Məkan yeniliyi', 'Place update')}
            </button>
            <button
              type="button"
              onClick={() => triggerToast(tr("Nümunə: 28 May metrosu yaxınlığında rampa müşahidəsi tapşırığı.", "Sample alert: a task to check a ramp near 28 May metro station was assigned."), "mission", tr("Yeni Missiya", "New mission"))}
              className="p-3 bg-orange/10 hover:bg-orange/20 text-orange border border-orange/20 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all hover:scale-[1.02] active:scale-95 text-center flex flex-col items-center justify-center gap-1"
            >
              <span className="text-lg">🎯</span>
              {tr('Yeni Missiya', 'New task')}
            </button>
            <button
              type="button"
              onClick={() => triggerToast(tr("Nümunə: üç məkan müşahidəsinə görə Müdafiəçi nişanı qazandınız.", "Sample alert: you earned the Advocate badge for checking three places."), "badge", tr("Nailiyyət Qazanıldı", "Achievement unlocked"))}
              className="p-3 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow border border-yellow-500/20 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all hover:scale-[1.02] active:scale-95 text-center flex flex-col items-center justify-center gap-1"
            >
              <span className="text-lg">🏆</span>
              {tr('Nailiyyət Bədci', 'Achievement badge')}
            </button>
          </div>
        </div>

        {/* Private feedback section */}
        <div className="card border border-teal/15 mt-8 bg-navy-light/60">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-teal/10 border border-teal/30 flex items-center justify-center text-teal shadow-[0_0_15px_rgba(45,212,191,0.1)]">
              <MessageSquare className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-black italic uppercase tracking-tight text-white">{tr('Platforma haqqında Geridönüş (Feedback)', 'Platform feedback')}</h3>
              <p className="text-xs text-muted-blue">{tr('Rəyini yalnız sən və səlahiyyətli moderatorlar görə bilər. Sağlamlıq məlumatlarını və əlaqə detallarını yazma.', 'Only you and authorized moderators can see this feedback. Do not include health information or contact details.')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Feedback Form */}
            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div className="space-y-2">
                <label className="label-xs text-muted-blue font-bold tracking-widest uppercase block text-[10px]">{tr('Geridönüşün növü', 'Feedback type')}</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setFeedbackType('positive')}
                    className={`flex-1 py-3 px-4 rounded-xl border font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer
                      ${feedbackType === 'positive' 
                        ? 'bg-teal/20 border-teal text-teal shadow-[0_0_15px_rgba(45,212,191,0.15)] scale-[1.02]' 
                        : 'bg-navy-lighter/20 border-white/5 text-muted-blue hover:text-white'}`}
                  >
                    <ThumbsUp className="w-4 h-4" /> {tr('Müsbət fikir', 'Positive')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackType('negative')}
                    className={`flex-1 py-3 px-4 rounded-xl border font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer
                      ${feedbackType === 'negative' 
                        ? 'bg-red-500/20 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.15)] scale-[1.02]' 
                        : 'bg-navy-lighter/20 border-white/5 text-muted-blue hover:text-white'}`}
                  >
                    <ThumbsDown className="w-4 h-4" /> {tr('Mənfi / İrad', 'Suggestion')}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="profile-feedback" className="label-xs text-muted-blue font-bold tracking-widest uppercase block text-[10px]">{tr('Sizin şərhləriniz və ya iradlarınız', 'Your comments and suggestions')}</label>
                <textarea
                  id="profile-feedback" value={feedbackComment} maxLength={1000}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder={feedbackType === 'positive' 
                    ? tr("Tətbiqdə ən çox bəyəndiyiniz xüsusiyyətlər...", "What did you like most?")
                    : tr("Bizim üçün inkişaf etdirilməsi təklif olunan nöqsanlar...", "What could we improve?")}
                  rows={4}
                  className="input-field-dense w-full resize-none p-4 text-sm bg-navy/60 border border-white/10 rounded-xl text-white outline-none focus:border-teal/50"
                  required
                />
                <div className="text-[10px] text-muted-blue text-right">
                  {formatNumber(feedbackComment.length)}/{formatNumber(1000)} {tr("simvol", "characters")}
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingFeedback || !feedbackComment.trim()}
                className="btn-primary-dense w-full flex items-center justify-center gap-2 py-3 bg-teal text-navy font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {submittingFeedback ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" /> {tr('Geridönüşü Göndər', 'Send feedback')}
                  </>
                )}
              </button>
            </form>

            {/* List of Latest Submissions */}
            <div className="flex flex-col h-full justify-between">
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-blue flex items-center gap-2">
                  {tr('Mənim geridönüşlərim', 'My feedback')}
                </h4>
                <div className="space-y-3 max-h-[290px] overflow-y-auto pr-2 scrollbar-thin">
                  {feedbackLoadError ? (
                    <p role="status" className="text-sm text-muted-blue">{tr('Geridönüşlər yüklənmədi. Bir qədər sonra yenidən yoxlayın.', 'Could not load feedback. Try again shortly.')}</p>
                  ) : appFeedbackList.length === 0 ? (
                    <div className="bg-navy/30 rounded-xl p-8 text-center text-muted-blue border border-white/5">
                      {tr('Hələ geridönüş göndərməmisiniz.', 'You have not sent feedback yet.')}
                    </div>
                  ) : (
                    appFeedbackList.map((item) => (
                      <div 
                        key={item.id} 
                        className={`p-4 rounded-xl border flex flex-col gap-2 transition-all ${
                          item.type === 'positive' 
                            ? 'bg-teal/5 border-teal/10' 
                            : 'bg-red-500/5 border-red-500/10'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-white">{item.userName}</span>
                            <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              item.type === 'positive' ? 'bg-teal/20 text-teal border border-teal/20' : 'bg-red-500/20 text-red-400 border border-red-500/20'
                            }`}>
                              {item.type === 'positive' ? tr(tr("Müsbət", "Positive"), "Positive") : tr(tr("Mənfi/İrad", "Suggestion"), "Suggestion")}
                            </span>
                          </div>
                          <span className="text-[9px] text-muted-blue font-mono">
                            {item.createdAt?.seconds 
                              ? formatDate(new Date(item.createdAt.seconds * 1000))
                              : tr(tr("İndi", "Now"), "Now")}
                          </span>
                        </div>
                        <p className="text-xs text-white-soft leading-relaxed pr-2 whitespace-pre-wrap">{item.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Sparkles Toast Message */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-10 left-1/2 z-[9999] bg-gradient-to-r from-orange to-yellow text-navy min-w-[320px] px-6 py-4 rounded-2xl shadow-2xl border border-orange/30 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-navy animate-bounce shrink-0" />
              <div>
                <span className="text-[9px] uppercase tracking-widest text-navy/60 font-black">{tr('XAL VƏ NALİYYƏT', 'Points and achievements')}</span>
                <p className="text-xs font-black leading-tight mt-0.5">{toastMsg}</p>
              </div>
            </div>
            <button 
              onClick={() => setToastMsg(null)}
              className="text-navy/60 hover:text-navy cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
