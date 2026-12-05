import React, { useState } from 'react';
import {
  Bot,
  Clock,
  CreditCard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Palette,
  Route,
  ScanLine,
  Sliders,
  Sparkles,
  TrainFront,
  UserCheck,
  X,
} from 'lucide-react';
import { PUNE_LOCATIONS } from '../data/puneNetwork';
import type {
  LocationId,
  PassTier,
  ThemePresetId,
  UserProfile,
  WorkspaceTab,
} from '../types/commute';
import { THEME_PRESETS } from '../utils/theme';

interface HeaderNavProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  themePreset: ThemePresetId;
  customHex: string;
  onThemeChange: (preset: ThemePresetId, customHex?: string) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile, applyDefaults?: boolean) => void;
}

const NAV_TABS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'trip', label: 'Trip Planner', icon: Route },
  { id: 'map', label: 'Metro Map', icon: MapIcon },
  { id: 'departures', label: 'Live Departures', icon: Clock },
  { id: 'advisor', label: 'Gemini AI Advisor', icon: Bot },
  { id: 'pass', label: 'Pass & Fares', icon: CreditCard },
  { id: 'scanner', label: 'Scan Board / Ticket', icon: ScanLine },
  { id: 'admin', label: 'Admin', icon: Sliders },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onTabChange,
  themePreset,
  customHex,
  onThemeChange,
  userProfile,
  onUpdateProfile,
}) => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authStep, setAuthStep] = useState<'auth' | 'preferences'>('auth');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');

  const [draftName, setDraftName] = useState(userProfile.name);
  const [draftEmail, setDraftEmail] = useState(userProfile.email);
  const [draftCollege, setDraftCollege] = useState(userProfile.collegeOrWorkplace);
  const [draftOrigin, setDraftOrigin] = useState<LocationId>(userProfile.defaultOriginId);
  const [draftDest, setDraftDest] = useState<LocationId>(userProfile.defaultDestinationId);
  const [draftBudget, setDraftBudget] = useState<number>(userProfile.defaultBudgetInr);
  const [draftPassTier, setDraftPassTier] = useState<PassTier>(userProfile.passTier);

  const openModal = () => {
    setDraftName(userProfile.name);
    setDraftEmail(userProfile.email);
    setDraftCollege(userProfile.collegeOrWorkplace);
    setDraftOrigin(userProfile.defaultOriginId);
    setDraftDest(userProfile.defaultDestinationId);
    setDraftBudget(userProfile.defaultBudgetInr);
    setDraftPassTier(userProfile.passTier);
    setAuthStep(userProfile.isLoggedIn ? 'preferences' : 'auth');
    setIsAuthOpen(true);
  };

  const handleInstantDemoLogin = () => {
    const demoProfile: UserProfile = {
      isLoggedIn: true,
      name: 'Aarav Kulkarni',
      email: 'aarav.kulkarni@vit.edu',
      collegeOrWorkplace: 'VIT Pune (Bibwewadi)',
      defaultOriginId: 'ramwadi-metro',
      defaultDestinationId: 'vit-pune',
      defaultBudgetInr: 100,
      passTier: 'vidyarthi',
      passId: 'PUNE-NCMC-2026-8419',
    };
    onUpdateProfile(demoProfile, true);
    setDraftName(demoProfile.name);
    setDraftEmail(demoProfile.email);
    setDraftCollege(demoProfile.collegeOrWorkplace);
    setDraftOrigin(demoProfile.defaultOriginId);
    setDraftDest(demoProfile.defaultDestinationId);
    setDraftBudget(demoProfile.defaultBudgetInr);
    setDraftPassTier(demoProfile.passTier);
    setAuthStep('preferences');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim() || 'Pune Commuter';
    const cleanedEmail = draftEmail.trim() || 'commuter@pune.in';
    onUpdateProfile(
      {
        ...userProfile,
        isLoggedIn: true,
        name: cleanedName,
        email: cleanedEmail,
        collegeOrWorkplace: draftCollege.trim() || 'VIT Pune / Kharadi',
      },
      false
    );
    setAuthStep('preferences');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(
      {
        ...userProfile,
        isLoggedIn: true,
        name: draftName.trim() || userProfile.name,
        email: draftEmail.trim() || userProfile.email,
        collegeOrWorkplace: draftCollege.trim() || userProfile.collegeOrWorkplace,
        defaultOriginId: draftOrigin,
        defaultDestinationId: draftDest,
        defaultBudgetInr: draftBudget,
        passTier: draftPassTier,
      },
      true
    );
    setIsAuthOpen(false);
  };

  const handleSignOut = () => {
    onUpdateProfile(
      {
        ...userProfile,
        isLoggedIn: false,
      },
      false
    );
    setIsAuthOpen(false);
  };

  return (
    <>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--cf-bg) 92%, transparent)',
          borderColor: 'var(--cf-border)',
        }}
      >
        {/* Top Live Transit Ticker */}
        <div
          className="border-b px-4 py-1.5 text-[11px] font-mono-tabular overflow-x-auto"
          style={{
            backgroundColor: 'var(--cf-surface)',
            borderColor: 'var(--cf-border)',
            color: 'var(--cf-text-muted)',
          }}
        >
          <div className="mx-auto max-w-[1440px] flex items-center justify-between gap-4 whitespace-nowrap">
            <div className="flex items-center gap-2">
              <span
                className="font-bold tracking-wide"
                style={{ color: 'var(--cf-accent)' }}
              >
                PUNE LIVE TRANSIT:
              </span>
              <span style={{ color: 'var(--cf-text)' }}>
                Aqua &amp; Purple Lines Operating on 6-Min Headway • District Court (Civil Court) Underground Interchange Operational • PMPML Feeder &amp; Metro Shuttle MS-20 Active
              </span>
            </div>
            <span className="font-semibold shrink-0" style={{ color: 'var(--cf-aqua)' }}>
              Mahametro + PMPML Live
            </span>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            {/* Brand + PUNE badge + Marathi Subtitle */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: 'var(--cf-accent-soft)',
                  borderColor: 'var(--cf-border-glow)',
                  color: 'var(--cf-accent)',
                }}
              >
                <TrainFront className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-extrabold tracking-tight">
                    CommuteFlow
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider"
                    style={{
                      backgroundColor: 'var(--cf-accent)',
                      color: 'var(--cf-accent-contrast)',
                    }}
                  >
                    PUNE
                  </span>
                </div>
                <p
                  className="text-[11px] font-medium truncate"
                  style={{ color: 'var(--cf-text-muted)' }}
                >
                  पुणे स्मार्ट ट्रान्झिट व मेट्रो मार्गदर्शक
                </p>
              </div>
            </div>

            {/* Right Side: Theme Switcher + Log In / Sign Up Profile Pill */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Theme Switcher */}
              <div
                className="flex items-center gap-1 rounded-lg border p-1"
                style={{
                  backgroundColor: 'var(--cf-surface)',
                  borderColor: 'var(--cf-border)',
                }}
                role="group"
                aria-label="Theme Switcher"
              >
                {THEME_PRESETS.map((preset) => {
                  const isActive = themePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.label}
                      onClick={() => onThemeChange(preset.id)}
                      className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      style={
                        isActive
                          ? {
                              backgroundColor: 'var(--cf-accent-soft)',
                              color: 'var(--cf-text)',
                              border: '1px solid var(--cf-border-glow)',
                            }
                          : {
                              color: 'var(--cf-text-muted)',
                              border: '1px solid transparent',
                            }
                      }
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: preset.swatch }}
                      />
                      <span className="hidden sm:inline">{preset.shortLabel}</span>
                    </button>
                  );
                })}

                <label
                  title="Custom Accent Color Picker"
                  className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                  style={
                    themePreset === 'custom'
                      ? {
                          backgroundColor: 'var(--cf-accent-soft)',
                          color: 'var(--cf-text)',
                          border: '1px solid var(--cf-border-glow)',
                        }
                      : {
                          color: 'var(--cf-text-muted)',
                          border: '1px solid transparent',
                        }
                  }
                >
                  <Palette className="h-3.5 w-3.5" style={{ color: customHex }} />
                  <span className="hidden md:inline">Custom</span>
                  <input
                    type="color"
                    aria-label="Pick custom accent color"
                    value={customHex}
                    onChange={(e) => onThemeChange('custom', e.target.value)}
                    className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              </div>

              {/* Log In / Sign Up Profile Pill */}
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={
                  userProfile.isLoggedIn
                    ? {
                        backgroundColor: 'var(--cf-accent-soft)',
                        borderColor: 'var(--cf-border-glow)',
                        color: 'var(--cf-text)',
                      }
                    : {
                        backgroundColor: 'var(--cf-accent)',
                        borderColor: 'transparent',
                        color: 'var(--cf-accent-contrast)',
                      }
                }
              >
                {userProfile.isLoggedIn ? (
                  <>
                    <UserCheck className="h-3.5 w-3.5" style={{ color: 'var(--cf-accent)' }} />
                    <span>{userProfile.name}</span>
                    <span className="hidden sm:inline opacity-75">· Preferences</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Log In / Sign Up</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 7 Navigation Tabs */}
          <nav
            aria-label="Main Transit Command Center Navigation"
            className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-1"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border"
                  style={
                    isActive
                      ? {
                          backgroundColor: 'var(--cf-accent)',
                          borderColor: 'var(--cf-accent)',
                          color: 'var(--cf-accent-contrast)',
                        }
                      : {
                          backgroundColor: 'var(--cf-surface)',
                          borderColor: 'var(--cf-border)',
                          color: 'var(--cf-text-muted)',
                        }
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Log In / Sign Up & Post-Signup Preferences Modal */}
      {isAuthOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="CommuteFlow Account and Preferences"
        >
          <div
            className="w-full max-w-md rounded-2xl border p-6 space-y-5 shadow-2xl"
            style={{
              backgroundColor: 'var(--cf-surface)',
              borderColor: 'var(--cf-border-glow)',
              color: 'var(--cf-text)',
            }}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--cf-border)' }}>
              <div>
                <h2 className="font-display text-base font-bold">
                  {authStep === 'auth'
                    ? authMode === 'signup'
                      ? 'Create Student Commuter Account'
                      : 'Welcome Back to CommuteFlow'
                    : 'Commuter Preferences Setup'}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--cf-text-muted)' }}>
                  {authStep === 'auth'
                    ? 'Sync your default Pune route, pass tier, and round-trip budget.'
                    : 'Personalize your default route, round-trip budget, and Smart Pass.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 cursor-pointer"
                style={{ color: 'var(--cf-text-muted)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {authStep === 'auth' ? (
              <div className="space-y-4">
                {/* 1-Click Instant Demo Login */}
                <button
                  type="button"
                  onClick={handleInstantDemoLogin}
                  className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition-transform active:scale-[0.99] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--cf-accent)',
                    color: 'var(--cf-accent-contrast)',
                  }}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>1-Click Instant Demo Login (Aarav Kulkarni · VIT Pune)</span>
                </button>

                <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
                  <div className="h-px flex-1" style={{ backgroundColor: 'var(--cf-border)' }} />
                  <span>or continue with email</span>
                  <div className="h-px flex-1" style={{ backgroundColor: 'var(--cf-border)' }} />
                </div>

                <div className="flex gap-1 rounded-lg border p-1" style={{ borderColor: 'var(--cf-border)' }}>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className="flex-1 rounded-md py-1.5 text-xs font-semibold cursor-pointer"
                    style={
                      authMode === 'signup'
                        ? { backgroundColor: 'var(--cf-accent-soft)', color: 'var(--cf-accent)' }
                        : { color: 'var(--cf-text-muted)' }
                    }
                  >
                    Sign Up
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="flex-1 rounded-md py-1.5 text-xs font-semibold cursor-pointer"
                    style={
                      authMode === 'login'
                        ? { backgroundColor: 'var(--cf-accent-soft)', color: 'var(--cf-accent)' }
                        : { color: 'var(--cf-text-muted)' }
                    }
                  >
                    Log In
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-xs font-medium mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        placeholder="e.g. Aarav Kulkarni"
                        className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--cf-surface-elevated)',
                          borderColor: 'var(--cf-border)',
                          color: 'var(--cf-text)',
                        }}
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium mb-1">College / Work Email</label>
                    <input
                      type="email"
                      required
                      value={draftEmail}
                      onChange={(e) => setDraftEmail(e.target.value)}
                      placeholder="name@college.edu"
                      className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--cf-surface-elevated)',
                        borderColor: 'var(--cf-border)',
                        color: 'var(--cf-text)',
                      }}
                    />
                  </div>

                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-xs font-medium mb-1">College / IT Park</label>
                      <input
                        type="text"
                        value={draftCollege}
                        onChange={(e) => setDraftCollege(e.target.value)}
                        placeholder="VIT Pune / EON IT Park Kharadi"
                        className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--cf-surface-elevated)',
                          borderColor: 'var(--cf-border)',
                          color: 'var(--cf-text)',
                        }}
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-lg border px-4 py-2.5 text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--cf-surface-elevated)',
                      borderColor: 'var(--cf-border-glow)',
                      color: 'var(--cf-text)',
                    }}
                  >
                    {authMode === 'signup' ? 'Continue to Preferences Setup →' : 'Log In & Configure →'}
                  </button>
                </form>
              </div>
            ) : (
              <form onSubmit={handleSavePreferences} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Default Origin</label>
                    <select
                      value={draftOrigin}
                      onChange={(e) => setDraftOrigin(e.target.value as LocationId)}
                      className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--cf-surface-elevated)',
                        borderColor: 'var(--cf-border)',
                        color: 'var(--cf-text)',
                      }}
                    >
                      {PUNE_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Default Destination</label>
                    <select
                      value={draftDest}
                      onChange={(e) => setDraftDest(e.target.value as LocationId)}
                      className="w-full rounded-lg border px-2.5 py-2 text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--cf-surface-elevated)',
                        borderColor: 'var(--cf-border)',
                        color: 'var(--cf-text)',
                      }}
                    >
                      {PUNE_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label className="font-medium">Default Round-Trip Budget (Going + Return)</label>
                    <span className="font-mono-tabular font-bold" style={{ color: 'var(--cf-accent)' }}>
                      ₹{draftBudget}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={500}
                    step={10}
                    value={draftBudget}
                    onChange={(e) => setDraftBudget(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[var(--cf-accent)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Active Transit Pass Tier</label>
                  <select
                    value={draftPassTier}
                    onChange={(e) => setDraftPassTier(e.target.value as PassTier)}
                    className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
                    style={{
                      backgroundColor: 'var(--cf-surface-elevated)',
                      borderColor: 'var(--cf-border)',
                      color: 'var(--cf-text)',
                    }}
                  >
                    <option value="vidyarthi">One Pune Vidyarthi Pass (30% off Metro · ₹17.50)</option>
                    <option value="smartcard">Standard NCMC Smart Card (10% off · ₹22.50)</option>
                    <option value="cash">Daily QR / Cash Ticket (Base ₹25)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-lg px-4 py-2.5 text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--cf-accent)',
                      color: 'var(--cf-accent-contrast)',
                    }}
                  >
                    Save &amp; Apply Preferences
                  </button>

                  {userProfile.isLoggedIn && (
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1 rounded-lg border px-3 py-2.5 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--cf-surface-elevated)',
                        borderColor: 'var(--cf-border)',
                        color: 'var(--cf-text-muted)',
                      }}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
