import React, { createContext, useContext, useState } from 'react';

export type SubscriptionTier = 'free' | 'premium';

export interface SubscriptionContextType {
  tier: SubscriptionTier;
  scanCount: number;
  sharedProfileIds: string[];
  setTier: (tier: SubscriptionTier) => void;
  incrementScanCount: () => void;
  addSharedProfileId: (id: string) => void;
  upgradeToPremium: () => Promise<void>;
  isPaywallOpen: boolean;
  setIsPaywallOpen: (open: boolean) => void;
  paywallTriggerReason: string;
  setPaywallTriggerReason: (reason: string) => void;
  triggerPaywall: (reason: string) => void;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tier, setTierState] = useState<SubscriptionTier>(() => {
    try {
      const loggedIn = localStorage.getItem("foodwise_logged_in") === "true";
      const activeId = localStorage.getItem("foodwise_active_account_id") || "1";
      const savedAccountsStr = localStorage.getItem("foodwise_accounts");
      let activeEmail = "";
      if (loggedIn && savedAccountsStr) {
        const parsedAccounts = JSON.parse(savedAccountsStr);
        if (Array.isArray(parsedAccounts)) {
          const activeUser = parsedAccounts.find((a: any) => String(a.id) === String(activeId));
          if (activeUser && activeUser.email) {
            activeEmail = activeUser.email.trim().toLowerCase();
          }
        }
      }
      
      if (activeEmail === "labelwise26@gmail.com") {
        return 'premium';
      }
    } catch (e) {
      console.error("Error evaluating initial sub context state:", e);
    }
    return (localStorage.getItem('foodwise_subscription_tier') as SubscriptionTier) || 'free';
  });
  
  const [scanCount, setScanCountState] = useState<number>(() => {
    const saved = localStorage.getItem('foodwise_total_scans_count');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [sharedProfileIds, setSharedProfileIdsState] = useState<string[]>(() => {
    const saved = localStorage.getItem('foodwise_shared_profile_ids');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [paywallTriggerReason, setPaywallTriggerReason] = useState("");

  const setTier = (newTier: SubscriptionTier) => {
    setTierState(newTier);
    localStorage.setItem('foodwise_subscription_tier', newTier);
  };

  const incrementScanCount = () => {
    setScanCountState(prev => {
      const next = prev + 1;
      localStorage.setItem('foodwise_total_scans_count', String(next));
      return next;
    });
  };

  const addSharedProfileId = (id: string) => {
    setSharedProfileIdsState(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      localStorage.setItem('foodwise_shared_profile_ids', JSON.stringify(next));
      return next;
    });
  };

  const triggerPaywall = (reason: string) => {
    setPaywallTriggerReason(reason);
    setIsPaywallOpen(true);
  };

  const upgradeToPremium = async () => {
    setTier('premium');
    setIsPaywallOpen(false);
  };

  return (
    <SubscriptionContext.Provider value={{
      tier,
      scanCount,
      sharedProfileIds,
      setTier,
      incrementScanCount,
      addSharedProfileId,
      upgradeToPremium,
      isPaywallOpen,
      setIsPaywallOpen,
      paywallTriggerReason,
      setPaywallTriggerReason,
      triggerPaywall
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
