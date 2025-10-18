import React from 'react';
import type { Feature } from './types';

// This feature is for the FAB, not displayed as a card.
// We'll give it some default styling properties to satisfy the type.
export const voiceAssistantFeature: Feature = {
  id: 'voice-assistant',
  titleKey: 'features.voiceAssistant.title',
  descriptionKey: 'features.voiceAssistant.description',
  icon: 'mic',
  bgColor: 'bg-gray-50',
  iconBgColor: 'bg-gray-100',
  iconColor: 'text-gray-600',
};

export const features: Feature[] = [
  {
    id: 'crop-recommendation',
    titleKey: 'features.cropRecommendation.title',
    descriptionKey: 'features.cropRecommendation.description',
    icon: 'recommend',
    bgColor: 'bg-green-50',
    iconBgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  {
    id: 'pest-detection',
    titleKey: 'features.pestDetection.title',
    descriptionKey: 'features.pestDetection.description',
    icon: 'bug_report',
    bgColor: 'bg-red-50',
    iconBgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  {
    id: 'soil-health',
    titleKey: 'features.soilHealth.title',
    descriptionKey: 'features.soilHealth.description',
    icon: 'science',
    bgColor: 'bg-amber-100',
    iconBgColor: 'bg-amber-200',
    iconColor: 'text-amber-700',
  },
  {
    id: 'weather-alerts',
    titleKey: 'features.weatherAlerts.title',
    descriptionKey: 'features.weatherAlerts.description',
    icon: 'cloud',
    bgColor: 'bg-blue-50',
    iconBgColor: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    id: 'market-prices',
    titleKey: 'features.marketPrices.title',
    descriptionKey: 'features.marketPrices.description',
    icon: 'monitoring',
    bgColor: 'bg-yellow-50',
    iconBgColor: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
  },
  {
    id: 'farming-calendar',
    titleKey: 'features.farmingCalendar.title',
    descriptionKey: 'features.farmingCalendar.description',
    icon: 'calendar_today',
    bgColor: 'bg-indigo-50',
    iconBgColor: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
  },
];
