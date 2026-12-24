'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { GarageDashboard } from '@/components/dashboard/GarageDashboard';
import { MaintenanceTracker } from '@/components/maintenance/MaintenanceTracker';
import { StravaGpxHub } from '@/components/strava-gpx/StravaGpxHub';
import { PreRideTools } from '@/components/tools/PreRideTools';
import { RideJournal } from '@/components/journal/RideJournal';
import { useGarage } from '@/context/GarageContext';

export default function HomePage() {
  const { activeTab } = useGarage();

  return (
    <AppShell>
      {activeTab === 'garaje' && <GarageDashboard />}
      {activeTab === 'mantenimiento' && <MaintenanceTracker />}
      {activeTab === 'strava' && <StravaGpxHub />}
      {activeTab === 'herramientas' && <PreRideTools />}
      {activeTab === 'diario' && <RideJournal />}
    </AppShell>
  );
}
