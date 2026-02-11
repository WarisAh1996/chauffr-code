"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScheduleRideView } from "./ScheduleRideView";
import { HomeContent } from "./HomeContent";

interface HomeScheduleWrapperProps {
  config: Record<string, string>;
  services: {
    label: string;
    iconName: "car" | "planeTakeoff" | "planeLanding" | "clock";
    key: string;
  }[];
  banners: { key: string; imageUrl: string | null }[];
  offerings: string[];
}

export function HomeScheduleWrapper({
  config,
  services,
  banners,
  offerings,
}: HomeScheduleWrapperProps) {
  const [showSchedule, setShowSchedule] = useState(false);

  return (
    <AnimatePresence mode="wait">
      {!showSchedule ? (
        <motion.div
          key="home"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <HomeContent
            config={config}
            services={services}
            banners={banners}
            offerings={offerings}
            onSearchBarClick={() => setShowSchedule(true)}
          />
        </motion.div>
      ) : (
        <motion.div
          key="schedule"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ScheduleRideView
            config={config}
            onBack={() => setShowSchedule(false)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
