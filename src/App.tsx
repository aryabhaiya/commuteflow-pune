import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialHubState, PUNE_LOCATIONS_MAP } from './data/puneNetwork';
import type {
  CommuteConditions,
  CommutePlanResponse,
  CorridorPresetChip,
  HubBucketState,
  JourneyDirection,
  LocationId,
  ThemePresetId,
  UserProfile,
  WorkspaceTab,
} from './types/commute';
import { applyThemeToDocument } from './utils/theme';
import { HeaderNav } from './components/HeaderNav';
import { TripPlannerTab } from './components/TripPlannerTab';
import { MetroMapTab } from './components/MetroMapTab';
import { LiveDeparturesTab } from './components/LiveDeparturesTab';
import { GeminiAdvisorTab } from './components/GeminiAdvisorTab';
import { PassFaresTab } from './components/PassFaresTab';
import { BusScannerTab } from './components/BusScannerTab';
import { HubLoadBalancer } from './components/HubLoadBalancer';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('trip');
  const [themePreset, setThemePreset] = useState<ThemePresetId>('pune-saffron');
  const [customHex, setCustomHex] = useState<string>('#FF6B00');

  const [originId, setOriginId] = useState<LocationId>('ramwadi-metro');
  const [destinationId, setDestinationId] = useState<LocationId>('vit-pune');
  const [direction, setDirection] = useState<JourneyDirection>('going');
  const [dailyBudgetInr, setDailyBudgetInr] = useState<number>(100);
  const [conditions, setConditions] = useState<CommuteConditions>({
    heavyRain: false,
    runningLate: false,
    heavyBag: false,
    feelingTired: false,
  });

  const [userProfile, setUserProfile] = useState<UserProfile>({
    isLoggedIn: false,
    name: 'Aarav Kulkarni',
    email: 'aarav.kulkarni@vit.edu',
    collegeOrWorkplace: 'VIT Pune (Bibwewadi)',
    defaultOriginId: 'ramwadi-metro',
    defaultDestinationId: 'vit-pune',
    defaultBudgetInr: 100,
    passTier: 'vidyarthi',
    passId: 'PUNE-NCMC-2026-8419',
  });

  const [selectedHubId, setSelectedHubId] = useState<'swargate' | 'ramwadi'>('swargate');
  const [hubState, setHubState] = useState<HubBucketState>(() =>
    createInitialHubState('swargate')
  );

  const [plan, setPlan] = useState<CommutePlanResponse | null>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(true);
  const [planError, setPlanError] = useState<string | null>(null);

  const requestCounterRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const budgetDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    applyThemeToDocument(themePreset, customHex);
  }, [themePreset, customHex]);

  const fetchCommutePlan = useCallback(
    async (
      targetOriginId: LocationId,
      targetDestId: LocationId,
      targetDirection: JourneyDirection,
      targetBudget: number,
      targetConditions: CommuteConditions,
      targetHubState: HubBucketState,
      targetPassTier: UserProfile['passTier']
    ) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const reqId = ++requestCounterRef.current;
      setIsLoadingPlan(true);
      setPlanError(null);

      try {
        const res = await fetch('/api/commute/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            originId: targetOriginId,
            destinationId: targetDestId,
            direction: targetDirection,
            dailyBudgetInr: targetBudget,
            conditions: targetConditions,
            hubState: targetHubState,
            passTier: targetPassTier,
          }),
        });

        const data = await res.json();
        if (reqId !== requestCounterRef.current) return;

        if (!res.ok) {
          throw new Error(data.error || 'Failed to compute commute plan.');
        }

        setPlan(data as CommutePlanResponse);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (reqId !== requestCounterRef.current) return;
        setPlanError(err instanceof Error ? err.message : 'Unable to reach route planner.');
      } finally {
        if (reqId === requestCounterRef.current) {
          setIsLoadingPlan(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void fetchCommutePlan(
      originId,
      destinationId,
      direction,
      dailyBudgetInr,
      conditions,
      hubState,
      userProfile.passTier
    );
    return () => {
      abortControllerRef.current?.abort();
      if (budgetDebounceRef.current) window.clearTimeout(budgetDebounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncHubForRoute = (oId: LocationId, dId: LocationId): HubBucketState => {
    const involvesKharadi = oId === 'kharadi-eon' || dId === 'kharadi-eon';
    const nextHubId: 'swargate' | 'ramwadi' = involvesKharadi ? 'ramwadi' : 'swargate';
    if (nextHubId !== selectedHubId) {
      setSelectedHubId(nextHubId);
      const nextHub = createInitialHubState(nextHubId);
      setHubState(nextHub);
      return nextHub;
    }
    return hubState;
  };

  const handleOriginChange = (nextOrigin: LocationId) => {
    setOriginId(nextOrigin);
    setPlan(null);
    const activeHub = syncHubForRoute(nextOrigin, destinationId);
    void fetchCommutePlan(
      nextOrigin,
      destinationId,
      direction,
      dailyBudgetInr,
      conditions,
      activeHub,
      userProfile.passTier
    );
  };

  const handleDestinationChange = (nextDest: LocationId) => {
    setDestinationId(nextDest);
    setPlan(null);
    const activeHub = syncHubForRoute(originId, nextDest);
    void fetchCommutePlan(
      originId,
      nextDest,
      direction,
      dailyBudgetInr,
      conditions,
      activeHub,
      userProfile.passTier
    );
  };

  const handleSwapLocations = () => {
    const nextO = destinationId;
    const nextD = originId;
    setOriginId(nextO);
    setDestinationId(nextD);
    setPlan(null);
    const activeHub = syncHubForRoute(nextO, nextD);
    void fetchCommutePlan(
      nextO,
      nextD,
      direction,
      dailyBudgetInr,
      conditions,
      activeHub,
      userProfile.passTier
    );
  };

  const handleDirectionChange = (nextDir: JourneyDirection) => {
    if (nextDir === direction) return;
    setDirection(nextDir);
    setPlan(null);
    void fetchCommutePlan(
      originId,
      destinationId,
      nextDir,
      dailyBudgetInr,
      conditions,
      hubState,
      userProfile.passTier
    );
  };

  const handleBudgetChange = (nextBudget: number) => {
    setDailyBudgetInr(nextBudget);
    if (budgetDebounceRef.current) {
      window.clearTimeout(budgetDebounceRef.current);
    }
    budgetDebounceRef.current = window.setTimeout(() => {
      void fetchCommutePlan(
        originId,
        destinationId,
        direction,
        nextBudget,
        conditions,
        hubState,
        userProfile.passTier
      );
    }, 280);
  };

  const handleToggleCondition = (key: keyof CommuteConditions) => {
    const nextConditions = { ...conditions, [key]: !conditions[key] };
    setConditions(nextConditions);
    void fetchCommutePlan(
      originId,
      destinationId,
      direction,
      dailyBudgetInr,
      nextConditions,
      hubState,
      userProfile.passTier
    );
  };

  const handleSelectPreset = (chip: CorridorPresetChip) => {
    setOriginId(chip.originId);
    setDestinationId(chip.destinationId);
    setDirection('going');
    setPlan(null);
    const activeHub = syncHubForRoute(chip.originId, chip.destinationId);
    void fetchCommutePlan(
      chip.originId,
      chip.destinationId,
      'going',
      dailyBudgetInr,
      conditions,
      activeHub,
      userProfile.passTier
    );
  };

  const handlePlanFromStation = (stationLocId: LocationId) => {
    setOriginId(stationLocId);
    setDirection('going');
    setActiveTab('trip');
    setPlan(null);
    const activeHub = syncHubForRoute(stationLocId, destinationId);
    void fetchCommutePlan(
      stationLocId,
      destinationId,
      'going',
      dailyBudgetInr,
      conditions,
      activeHub,
      userProfile.passTier
    );
  };

  const handleUpdateProfile = (nextProfile: UserProfile, applyDefaults?: boolean) => {
    setUserProfile(nextProfile);
    if (applyDefaults) {
      setOriginId(nextProfile.defaultOriginId);
      setDestinationId(nextProfile.defaultDestinationId);
      setDailyBudgetInr(nextProfile.defaultBudgetInr);
      const activeHub = syncHubForRoute(
        nextProfile.defaultOriginId,
        nextProfile.defaultDestinationId
      );
      void fetchCommutePlan(
        nextProfile.defaultOriginId,
        nextProfile.defaultDestinationId,
        direction,
        nextProfile.defaultBudgetInr,
        conditions,
        activeHub,
        nextProfile.passTier
      );
    }
  };

  const handleSelectHub = (hubId: 'swargate' | 'ramwadi') => {
    setSelectedHubId(hubId);
    const nextHub = createInitialHubState(hubId);
    setHubState(nextHub);
    void fetchCommutePlan(
      originId,
      destinationId,
      direction,
      dailyBudgetInr,
      conditions,
      nextHub,
      userProfile.passTier
    );
  };

  const handleSimulateRushHour = () => {
    const saturatedHub: HubBucketState = {
      ...hubState,
      bucketACount: 50,
      bucketBCount: Math.min(50, hubState.bucketBCount + 14),
      cooldownMinutes: 18,
      isRushHour: true,
    };
    setHubState(saturatedHub);
    void fetchCommutePlan(
      originId,
      destinationId,
      direction,
      dailyBudgetInr,
      conditions,
      saturatedHub,
      userProfile.passTier
    );
  };

  const handleResetWindow = () => {
    const resetHub = createInitialHubState(selectedHubId);
    setHubState(resetHub);
    void fetchCommutePlan(
      originId,
      destinationId,
      direction,
      dailyBudgetInr,
      conditions,
      resetHub,
      userProfile.passTier
    );
  };

  const handleThemeChange = (preset: ThemePresetId, nextHex?: string) => {
    setThemePreset(preset);
    if (nextHex) {
      setCustomHex(nextHex);
    }
  };

  const originLabel = PUNE_LOCATIONS_MAP[originId]?.shortLabel ?? 'Ramwadi Metro';
  const destLabel = PUNE_LOCATIONS_MAP[destinationId]?.shortLabel ?? 'VIT Pune';
  const corridorName =
    direction === 'going' ? `${originLabel} → ${destLabel}` : `${destLabel} → ${originLabel}`;

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        themePreset={themePreset}
        customHex={customHex}
        onThemeChange={handleThemeChange}
        userProfile={userProfile}
        onUpdateProfile={handleUpdateProfile}
      />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 pb-16">
        {activeTab === 'trip' && (
          <TripPlannerTab
            originId={originId}
            destinationId={destinationId}
            direction={direction}
            dailyBudgetInr={dailyBudgetInr}
            conditions={conditions}
            plan={plan}
            isLoading={isLoadingPlan}
            error={planError}
            onOriginChange={handleOriginChange}
            onDestinationChange={handleDestinationChange}
            onSwapLocations={handleSwapLocations}
            onDirectionChange={handleDirectionChange}
            onBudgetChange={handleBudgetChange}
            onToggleCondition={handleToggleCondition}
            onSelectPreset={handleSelectPreset}
            onRetry={() =>
              void fetchCommutePlan(
                originId,
                destinationId,
                direction,
                dailyBudgetInr,
                conditions,
                hubState,
                userProfile.passTier
              )
            }
          />
        )}

        {activeTab === 'map' && (
          <MetroMapTab onPlanFromStation={handlePlanFromStation} />
        )}

        {activeTab === 'departures' && <LiveDeparturesTab />}

        {activeTab === 'advisor' && (
          <GeminiAdvisorTab
            originLabel={originLabel}
            destinationLabel={destLabel}
            budgetInr={dailyBudgetInr}
            passTierLabel={
              userProfile.passTier === 'vidyarthi'
                ? 'One Pune Vidyarthi Pass (30% off)'
                : userProfile.passTier === 'smartcard'
                  ? 'NCMC Smart Card (10% off)'
                  : 'Daily Cash/QR'
            }
          />
        )}

        {activeTab === 'pass' && <PassFaresTab userProfile={userProfile} />}

        {activeTab === 'scanner' && <BusScannerTab corridorName={corridorName} />}

        {activeTab === 'admin' && (
          <HubLoadBalancer
            corridorName={corridorName}
            selectedHubId={selectedHubId}
            onSelectHub={handleSelectHub}
            hubState={hubState}
            isLoadingPlan={isLoadingPlan}
            onSimulateRushHour={handleSimulateRushHour}
            onResetWindow={handleResetWindow}
          />
        )}
      </main>
    </div>
  );
}
