import { useAuth } from './components/AuthContext';
import { DEFAULT_PROFILE } from './utils/storage';
import {
  AI_REPORTS_STORAGE_KEY,
  fetchCloudWorkspace,
  LAB_QUALITY_KEY,
  LANG_KEY,
  mergeCloudWithLocal,
  pushCloudWorkspace,
  readLocalAiReportsDraft,
  readLocalPreferences,
  readLocalRiasecAnswers,
  RIASEC_ANSWERS_KEY,
  useCloudSyncStatus,
} from './utils/cloudSync';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { LabId, StudentProfile } from './types';
import { isValidLabId } from './data/labRegistry';
import { loadStudentProfile, saveStudentProfile } from './utils/storage';
import { Sparkles, ShieldCheck, WifiOff, Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { useLanguage } from './i18n/LanguageContext';
import { isNativeCapacitorApp } from './utils/capacitorBridge';
import { useNativeShell } from './utils/useNativeShell';
import { MotionConfig } from 'motion/react';
import { KaioAmbientBackdrop, KaioToastProvider } from './components/kaio';

const ChamAiChatbot = lazy(() => import('./components/ChamAiChatbot').then(m => ({ default: m.ChamAiChatbot })));

const HomeView = lazy(() => import('./components/HomeView').then(m => ({ default: m.HomeView })));
const ProfileView = lazy(() => import('./components/ProfileView').then(m => ({ default: m.ProfileView })));
const RecommendationsView = lazy(() => import('./components/RecommendationsView').then(m => ({ default: m.RecommendationsView })));
const ConsultationView = lazy(() => import('./components/ConsultationView').then(m => ({ default: m.ConsultationView })));
const SimulationTasksView = lazy(() => import('./components/SimulationTasksView').then(m => ({ default: m.SimulationTasksView })));
const EnterpriseExperienceView = lazy(() => import('./components/EnterpriseExperienceView').then(m => ({ default: m.EnterpriseExperienceView })));
const UniversityAdmissionsView = lazy(() => import('./components/UniversityAdmissionsView').then(m => ({ default: m.UniversityAdmissionsView })));
const VideoStoriesView = lazy(() => import('./components/VideoStoriesView').then(m => ({ default: m.VideoStoriesView })));
const ReportView = lazy(() => import('./components/ReportView').then(m => ({ default: m.ReportView })));
const AdminView = lazy(() => import('./components/DatabaseAdminView').then(m => ({ default: m.DatabaseAdminView })));
const PrivacyPolicyView = lazy(() => import('./components/PrivacyPolicyView').then(m => ({ default: m.PrivacyPolicyView })));
const PhuongAssistantModal = lazy(() => import('./components/PhuongAssistantModal').then(m => ({ default: m.PhuongAssistantModal })));

export default function App() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  // Android/iOS app shell only — web keeps its existing behaviour untouched.
  const [isNativeApp] = useState(() => isNativeCapacitorApp());
  useNativeShell(isNativeApp);
  const [profileReady, setProfileReady] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profile, setProfile] = useState<StudentProfile>(() => loadStudentProfile());
  const [cloudDirtyTick, setCloudDirtyTick] = useState(0);
  const cloudSync = useCloudSyncStatus();

  const [currentTab, setCurrentTab] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const tab = urlParams.get('tab');
      if (tab) return tab;
      const pathname = window.location.pathname.replace(/\/+$/, '');
      if (pathname === '/privacy') return 'privacy';
    }
    return 'home';
  });
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedLabId, setSelectedLabId] = useState<LabId | null>(() => {
    if (typeof window !== 'undefined') {
      const lab = new URLSearchParams(window.location.search).get('lab');
      if (isValidLabId(lab)) return lab;
    }
    return null;
  });
  const [selectedMajorFilter, setSelectedMajorFilter] = useState<string | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isChamAiOpen, setIsChamAiOpen] = useState(false);
  const [hasLoadedChamAi, setHasLoadedChamAi] = useState(false);
  const [chamAiInitialPrompt, setChamAiInitialPrompt] = useState<string | null>(null);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // Visited tabs (no consecutive duplicates, capped) for the Android hardware back button
  const tabHistoryRef = useRef<string[]>([currentTab]);
  const pushTabHistory = (tab: string) => {
    const h = tabHistoryRef.current;
    if (h[h.length - 1] === tab) return;
    h.push(tab);
    if (h.length > 30) h.splice(0, h.length - 30);
  };

  // Latest UI state for the (once-registered) back-button listener
  const backStateRef = useRef({ isChamAiOpen, isMoreOpen, isAssistantOpen, currentTab, selectedLabId });
  backStateRef.current = { isChamAiOpen, isMoreOpen, isAssistantOpen, currentTab, selectedLabId };

  // Light theme lock: OS dark mode must never clash with light Tailwind utilities
  useEffect(() => {
    document.documentElement.dataset.theme = 'light';
  }, []);

  // Native app: remember each bottom-nav tab's scroll position, like a real app's tab stack
  const tabScrollRef = useRef<Record<string, number>>({});
  const pendingScrollRestoreRef = useRef<number | null>(null);
  const restoreTimerRef = useRef<number | null>(null);
  const cancelScrollRestore = () => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
  };
  useLayoutEffect(() => {
    if (!isNativeApp || pendingScrollRestoreRef.current === null) return;
    const target = pendingScrollRestoreRef.current;
    pendingScrollRestoreRef.current = null;
    cancelScrollRestore();
    // Lazy views may need a few frames (or a chunk load) before they are tall enough to scroll.
    // Stops as soon as the user touches/scrolls, so it never fights their own gesture.
    let tries = 0;
    const restore = () => {
      restoreTimerRef.current = null;
      window.scrollTo({ top: target, behavior: 'instant' as ScrollBehavior });
      if (Math.abs(window.scrollY - target) > 4 && tries++ < 20) {
        restoreTimerRef.current = window.setTimeout(restore, 50);
      }
    };
    restore();
    const stop = () => cancelScrollRestore();
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('wheel', stop, { passive: true, once: true });
    return () => {
      cancelScrollRestore();
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('wheel', stop);
    };
  }, [currentTab, isNativeApp]);

  // Synchronize tab state with URL query without losing lang parameter
  const handleNavigateTab = (tab: string, opts?: { fromBottomNav?: boolean }) => {
    if (isNativeApp) {
      cancelScrollRestore();
      if (tab === currentTab) {
        // Re-tapping the active tab scrolls back to its top (standard app behaviour)
        setIsMoreOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      tabScrollRef.current[currentTab] = window.scrollY;
      const saved = opts?.fromBottomNav ? tabScrollRef.current[tab] : undefined;
      pendingScrollRestoreRef.current = saved ?? 0;
    }
    setCurrentTab(tab);
    setIsMoreOpen(false);
    pushTabHistory(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.pathname.replace(/\/+$/, '') === '/privacy') {
        url.pathname = '/';
      }
      url.searchParams.set('tab', tab);
      window.history.pushState({}, '', url.toString());
    }
    if (!isNativeApp) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = urlParams.get('tab');
        if (tabParam) {
          pushTabHistory(tabParam);
          setCurrentTab(tabParam);
          return;
        }
        const pathname = window.location.pathname.replace(/\/+$/, '');
        const next = pathname === '/privacy' ? 'privacy' : 'home';
        pushTabHistory(next);
        setCurrentTab(next);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Capacitor hardware back button: close overlays first, then walk tab history, then exit
  useEffect(() => {
    const switchTab = (tab: string) => {
      setCurrentTab(tab);
      const url = new URL(window.location.href);
      if (url.pathname.replace(/\/+$/, '') === '/privacy') url.pathname = '/';
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0 });
    };
    const handleBack = (event: Event) => {
      const st = backStateRef.current;
      if (st.isChamAiOpen) {
        event.preventDefault();
        setIsChamAiOpen(false);
        return;
      }
      if (st.isMoreOpen) {
        event.preventDefault();
        setIsMoreOpen(false);
        return;
      }
      if (st.isAssistantOpen) {
        event.preventDefault();
        setIsAssistantOpen(false);
        return;
      }
      if (
        st.selectedLabId ||
        document.querySelector('[role="dialog"], .lab-backdrop, .lab-session')
      ) {
        event.preventDefault();
        return; // Do NOT stopImmediatePropagation — let the open child modal/3D lab listener close itself
      }
      const history = tabHistoryRef.current;
      if (history.length > 1) {
        history.pop();
        const previous = history[history.length - 1];
        event.preventDefault();
        switchTab(previous);
        return;
      }
      if (st.currentTab !== 'home') {
        event.preventDefault();
        switchTab('home');
        return;
      }
      // Already home with nothing open: leave defaultPrevented false so the app exits.
    };
    window.addEventListener('chamviec:back', handleBack);
    return () => window.removeEventListener('chamviec:back', handleBack);
  }, []);

  // Always save profile changes locally so guests have full persistence
  useEffect(() => {
    saveStudentProfile(profile);
  }, [profile]);

  // Listen for non-profile state updates (language, lab quality, RIASEC draft answers, AI reports)
  useEffect(() => {
    const onCloudDirty = () => setCloudDirtyTick((n) => n + 1);
    window.addEventListener('cham-cloud-dirty', onCloudDirty);
    return () => window.removeEventListener('cham-cloud-dirty', onCloudDirty);
  }, []);

  // Hydrate full web state from Cloud (/api/cloud-state) for both guests and signed-in users
  useEffect(() => {
    let cancelled = false;
    setProfileError('');
    setProfileReady(false);

    fetchCloudWorkspace(Boolean(user))
      .then((res) => {
        if (cancelled) return;
        const localProfile = loadStudentProfile();
        if (res.ok && res.state) {
          const cloudState = res.state;
          const mergedProfile = mergeCloudWithLocal(
            localProfile,
            cloudState.profile || null,
            user?.id,
          );
          setProfile(mergedProfile);
          saveStudentProfile(mergedProfile);

          try {
            if (cloudState.riasecAnswers && typeof cloudState.riasecAnswers === 'object') {
              const localAnswers = readLocalRiasecAnswers();
              if (
                Object.keys(cloudState.riasecAnswers).length >= Object.keys(localAnswers).length &&
                Object.keys(cloudState.riasecAnswers).length > 0
              ) {
                localStorage.setItem(RIASEC_ANSWERS_KEY, JSON.stringify(cloudState.riasecAnswers));
              }
            }
            if (cloudState.preferences?.language) {
              const urlLang = new URLSearchParams(window.location.search).get('lang');
              if (urlLang !== 'vi' && urlLang !== 'en') {
                localStorage.setItem(LANG_KEY, cloudState.preferences.language);
              }
            }
            if (cloudState.preferences?.labQuality) {
              localStorage.setItem(LAB_QUALITY_KEY, cloudState.preferences.labQuality);
              window.dispatchEvent(
                new CustomEvent('cham-lab-quality', { detail: cloudState.preferences.labQuality }),
              );
            }
            if (Array.isArray(cloudState.aiReportsDraft) && cloudState.aiReportsDraft.length > 0) {
              const localReports = readLocalAiReportsDraft();
              const byId = new Map<string, any>();
              for (const item of [...localReports, ...cloudState.aiReportsDraft] as any[]) {
                if (item && typeof item === 'object' && item.messageId) {
                  byId.set(String(item.messageId), item);
                }
              }
              if (byId.size > 0) {
                localStorage.setItem(
                  AI_REPORTS_STORAGE_KEY,
                  JSON.stringify(Array.from(byId.values()).slice(-100)),
                );
              }
            }
            window.dispatchEvent(new CustomEvent('cham-cloud-hydrated', { detail: cloudState }));
          } catch {
            // ignore storage errors
          }
        } else if (user?.id) {
          const normalized = { ...DEFAULT_PROFILE, ...localProfile, id: user.id };
          setProfile(normalized);
          saveStudentProfile(normalized);
        }
        setProfileReady(true);
      })
      .catch(() => {
        if (!cancelled) setProfileReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Debounced full web state sync to Cloud (/api/cloud-state) for both guests and signed-in users
  useEffect(() => {
    if (!profileReady) return;
    if (user && profile.id !== user.id) return;
    const timer = setTimeout(() => {
      pushCloudWorkspace(
        {
          profile,
          riasecAnswers: readLocalRiasecAnswers(),
          preferences: readLocalPreferences(),
          roleplayAttempts: profile.roleplayAttempts || [],
          labSessions: profile.labCompletions || [],
          aiReportsDraft: readLocalAiReportsDraft(),
        },
        Boolean(user),
      ).catch(() => {});
    }, 700);
    return () => clearTimeout(timer);
  }, [profile, user?.id, profileReady, cloudDirtyTick]);

  const handleOpenTask = (taskId: string) => {
    setSelectedLabId(null);
    setSelectedTaskId(taskId);
    handleNavigateTab('tasks');
  };

  const handleOpenLab = (labId: LabId) => {
    setSelectedTaskId(null);
    setSelectedLabId(labId);
    setIsChamAiOpen(false);
    handleNavigateTab('tasks');
  };

  const handleSelectMajor = (majorId: string) => {
    setSelectedMajorFilter(majorId);
    handleNavigateTab('admissions');
  };

  const handleAskChamAi = (question: string) => {
    setChamAiInitialPrompt(question);
    setHasLoadedChamAi(true);
    setIsChamAiOpen(true);
  };

  const handleOpenChamAi = () => {
    setHasLoadedChamAi(true);
    setIsChamAiOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <KaioToastProvider>
        {isNativeApp && <KaioAmbientBackdrop />}
        <div
          className={`min-h-dvh flex flex-col ${
            isNativeApp ? 'bg-transparent relative z-0' : 'bg-(--md-sys-color-surface)'
          } text-(--md-sys-color-on-surface) font-(family-name:--font-body)`}
        >
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={handleNavigateTab}
        profile={profile}
        onOpenAssistant={handleOpenChamAi}
        isMoreOpen={isMoreOpen}
        setIsMoreOpen={setIsMoreOpen}
      />

      {/* Lightweight offline status banner */}
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="bg-(--cv-amber-container) text-(--cv-on-amber-container) border-b border-(--md-sys-color-outline-variant) px-4 py-2 text-xs sm:text-sm"
        >
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {language === 'vi'
                ? 'Bạn đang ngoại tuyến — hồ sơ lưu trên máy, trắc nghiệm và xưởng 3D vẫn dùng được; đồng bộ tài khoản & Đom đóm LUMI trực tuyến cần kết nối mạng.'
                : 'You are offline — your local profile, survey, and 3D labs remain usable; cloud sync and live Firefly LUMI require an internet connection.'}
            </span>
          </div>
        </div>
      )}

      {profileError && <p role="alert" className="p-3 text-rose-700">{profileError}</p>}
      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-8">
        <Suspense
          fallback={
            isNativeApp ? (
              <div role="status" className="cv-view-skeleton" aria-label={language === 'vi' ? 'Đang tải…' : 'Loading…'}>
                <span className="cv-view-skeleton__block cv-view-skeleton__block--hero" />
                <span className="cv-view-skeleton__block cv-view-skeleton__block--line" />
                <span className="cv-view-skeleton__block cv-view-skeleton__block--line cv-view-skeleton__block--short" />
                <span className="cv-view-skeleton__block cv-view-skeleton__block--card" />
                <span className="cv-view-skeleton__block cv-view-skeleton__block--card" />
              </div>
            ) : (
              <p role="status" className="py-10 text-center text-(--md-sys-color-on-surface-variant)">{language === 'vi' ? 'Đang tải…' : 'Loading…'}</p>
            )
          }
        >
        <div key={currentTab} className="cv-tab-view">
        {currentTab === 'home' && (
          <HomeView
            onStartDiscovery={() => handleNavigateTab('profile')}
            onExploreTasks={() => handleNavigateTab('tasks')}
            onWatchStories={() => handleNavigateTab('videos')}
            onViewAdmissions={() => handleNavigateTab('admissions')}
            onViewRecommendations={() => handleNavigateTab('recommendations')}
            onViewEnterprise={() => handleNavigateTab('enterprise')}
          />
        )}

        {currentTab === 'profile' && user && !profileReady && <p>Đang tải hồ sơ…</p>}
        {currentTab === 'profile' && (!user || profileReady) && (
          <ProfileView key={user?.id || 'guest'}
            profile={profile}
            setProfile={setProfile}
            onGoToRecommendations={() => handleNavigateTab('recommendations')}
          />
        )}

        {currentTab === 'recommendations' && (
          <RecommendationsView
            profile={profile}
            setProfile={setProfile}
            onOpenTask={handleOpenTask}
            onOpenLab={handleOpenLab}
            onSelectMajor={handleSelectMajor}
          />
        )}

        {currentTab === 'consultation' && (
          <ConsultationView
            onExploreCareers={() => handleNavigateTab('recommendations')}
            onOpenAssistant={handleOpenChamAi}
          />
        )}

        {currentTab === 'tasks' && (
          <SimulationTasksView
            selectedTaskId={selectedTaskId}
            setSelectedTaskId={setSelectedTaskId}
            selectedLabId={selectedLabId}
            setSelectedLabId={setSelectedLabId}
            profile={profile}
            setProfile={setProfile}
          />
        )}

        {currentTab === 'enterprise' && (
          <EnterpriseExperienceView />
        )}

        {currentTab === 'admissions' && (
          <UniversityAdmissionsView
            profile={profile}
            setProfile={setProfile}
            selectedMajorFilter={selectedMajorFilter}
            onAskAiAboutSchool={handleAskChamAi}
          />
        )}

        {currentTab === 'videos' && (
          <VideoStoriesView
            profile={profile}
            setProfile={setProfile}
            onOpenTask={handleOpenTask}
          />
        )}

        {currentTab === 'report' && (
          <ReportView profile={profile} />
        )}

        {currentTab === 'admin' && (
          <AdminView />
        )}

        {currentTab === 'privacy' && (
          <PrivacyPolicyView onBack={() => handleNavigateTab('home')} />
        )}
        </div>
        </Suspense>
      </main>

      {/* Đom đóm LUMI — Trợ lý hướng nghiệp AI (Lazy-loaded drawer for fast initial paint) */}
      {hasLoadedChamAi ? (
        <Suspense fallback={null}>
          <ChamAiChatbot
            key={user?.id || 'guest'}
            isOpen={isChamAiOpen}
            onClose={() => setIsChamAiOpen(false)}
            onOpen={handleOpenChamAi}
            profile={profile}
            userId={user?.id || null}
            onSyncCoachProgress={(coachProgress) =>
              setProfile((prev) => ({ ...prev, coachProgress }))
            }
            onOpenEnterpriseVisits={() => {
              setIsChamAiOpen(false);
              handleNavigateTab('enterprise');
            }}
            currentContext={currentTab}
            initialPrompt={chamAiInitialPrompt}
            onClearInitialPrompt={() => setChamAiInitialPrompt(null)}
            onNavigateTab={(tab) => {
              setIsChamAiOpen(false);
              handleNavigateTab(tab);
            }}
            onOpenLab={handleOpenLab}
          />
        </Suspense>
      ) : (
        <button
          type="button"
          onClick={handleOpenChamAi}
          aria-label={
            language === 'vi'
              ? 'Mở Đom đóm LUMI — Chuyên gia hướng nghiệp AI'
              : 'Open Firefly LUMI — AI Career Guide'
          }
          className="chat-launcher cv-ai-fab fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 md:bottom-6 md:right-6 z-40"
        >
          <span className="cv-ai-fab__logo">
            <img src="/avatar-lumi.webp" alt="Đom đóm LUMI" width={40} height={40} />
            <span className="cv-ai-fab__dot" aria-hidden="true" />
          </span>
          <span className="flex flex-col items-start text-left leading-tight">
            <span className="cv-ai-fab__label">
              {language === 'vi' ? 'Đom đóm LUMI' : 'Firefly LUMI'}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#DFF2EC]">
              {language === 'vi' ? 'Hướng nghiệp AI' : 'AI Career Guide'}
            </span>
          </span>
          <Sparkles className="w-4 h-4 text-[#E9B949]" aria-hidden="true" />
        </button>
      )}

      {/* Assistant Modal (Cô Phượng) */}
      <Suspense fallback={null}>
      {isAssistantOpen && <PhuongAssistantModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        profile={profile}
        currentTab={currentTab}
      />}
      </Suspense>

      {/* Footer */}
      <footer className="cv-app-footer mt-auto pt-4 pb-[calc(88px+env(safe-area-inset-bottom))] md:pt-8 md:pb-8 text-xs border-t bg-(--md-sys-color-surface-container-low) border-(--md-sys-color-outline-variant) text-(--md-sys-color-on-surface-variant)">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {/* Compact mobile footer */}
          <div className="md:hidden space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-(--md-sys-color-ink) cv-font-display">CHẠM VIỆC</span>
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-(--md-sys-color-surface-container) text-(--md-sys-color-on-surface-variant)"
                  title={cloudSync.lastSyncedAt || ''}
                >
                  {cloudSync.status === 'syncing' || cloudSync.status === 'hydrating' ? (
                    <RefreshCw className="w-3 h-3 animate-spin" aria-hidden="true" />
                  ) : cloudSync.status === 'offline' || cloudSync.status === 'error' ? (
                    <CloudOff className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Cloud className="w-3 h-3 text-(--md-sys-color-primary)" aria-hidden="true" />
                  )}
                  <span>
                    {cloudSync.status === 'syncing' || cloudSync.status === 'hydrating'
                      ? language === 'vi'
                        ? 'Đang lưu Cloud'
                        : 'Syncing'
                      : cloudSync.status === 'offline' || cloudSync.status === 'error'
                        ? language === 'vi'
                          ? 'Cache cục bộ'
                          : 'Local cache'
                        : language === 'vi'
                          ? 'Đã lưu Cloud'
                          : 'Cloud synced'}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleNavigateTab('privacy')}
                  className="footer-link min-h-[44px] px-2"
                >
                  {t.footer.privacyPolicy}
                </button>
                {user?.role === 'admin' && <button
                  onClick={() => handleNavigateTab('admin')}
                  className="footer-link min-h-[44px] px-2"
                >
                  {t.footer.audit}
                </button>}
              </div>
            </div>
            <p className="text-[11px] leading-snug line-clamp-2">{t.footer.disclaimer}</p>
          </div>

          <div className="hidden md:flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 font-bold text-(--md-sys-color-ink) text-sm cv-font-display">
                <img
                  src="/logo.png"
                  alt="CHẠM VIỆC Logo"
                  className="w-8 h-8 rounded-xl object-contain bg-white p-0.5 border border-(--md-sys-color-outline-variant)"
                />
                <span>{t.footer.subtitle}</span>
              </div>
              <p className="mt-1 text-(--md-sys-color-on-surface-variant)">
                {language === 'vi' ? 'Thông điệp: ' : 'Motto: '}
                <strong>{t.footer.message}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <button
                onClick={() => handleNavigateTab('profile')}
                className="footer-link"
              >
                {t.footer.selfExplore}
              </button>
              <button
                onClick={() => handleNavigateTab('admissions')}
                className="footer-link"
              >
                {t.footer.cutoffs}
              </button>
              <button
                onClick={() => handleNavigateTab('consultation')}
                className="footer-link"
              >
                {t.nav.consultation}
              </button>
              <button
                onClick={() => handleNavigateTab('privacy')}
                className="footer-link"
              >
                {t.footer.privacyPolicy}
              </button>
              {user?.role === 'admin' && <button
                onClick={() => handleNavigateTab('admin')}
                className="footer-link"
              >
                {t.footer.audit}
              </button>}
            </div>
          </div>

          <div className="hidden md:flex pt-4 border-t border-(--md-sys-color-outline-variant) flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-(--md-sys-color-on-surface-variant)">
            <div>
              {t.footer.disclaimer}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-(--md-sys-color-surface-container) text-(--md-sys-color-on-surface-variant)"
                title={cloudSync.lastSyncedAt || ''}
              >
                {cloudSync.status === 'syncing' || cloudSync.status === 'hydrating' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-(--md-sys-color-primary)" aria-hidden="true" />
                ) : cloudSync.status === 'offline' || cloudSync.status === 'error' ? (
                  <CloudOff className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 text-(--md-sys-color-primary)" aria-hidden="true" />
                )}
                <span>
                  {cloudSync.status === 'syncing' || cloudSync.status === 'hydrating'
                    ? language === 'vi'
                      ? 'Đang đồng bộ Cloud...'
                      : 'Syncing to Cloud...'
                    : cloudSync.status === 'offline' || cloudSync.status === 'error'
                      ? language === 'vi'
                        ? 'Đang dùng bộ nhớ đệm (Offline)'
                        : 'Offline cache'
                      : language === 'vi'
                        ? cloudSync.ownerKind === 'user'
                          ? 'Đã đồng bộ Cloud (Tài khoản)'
                          : 'Đã đồng bộ Cloud (Phiên khách)'
                        : 'Synced to Cloud'}
                </span>
              </span>
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-(--md-sys-color-primary)" />
                <span>{t.footer.privacyNote}</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
        </div>
      </KaioToastProvider>
    </MotionConfig>
  );
}
