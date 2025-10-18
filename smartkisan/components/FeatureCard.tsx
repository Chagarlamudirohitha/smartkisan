import React from 'react';
import { useTranslation } from 'react-i18next';
import type { Feature } from '../types';

interface FeatureCardProps {
    feature: Feature;
    onClick: () => void;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ feature, onClick }) => {
    const { t } = useTranslation();

    return (
        <button
            onClick={onClick}
            className={`${feature.bgColor} p-8 rounded-xl shadow-lg card-glow flex flex-col justify-between items-center text-center h-full w-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
            aria-label={`Select ${t(feature.titleKey)}`}
        >
           {/* Icon */}
<div className={`${feature.iconBgColor} w-16 h-16 flex items-center justify-center rounded-full mb-6 shadow-md`}>
  <div className="flex items-center justify-center w-12 h-12">
    <span
      className={`material-icons ${feature.iconColor}`}
      style={{
        fontSize: '24px',
        lineHeight: '1',
        transform: feature.icon === 'monitoring' ? 'translateX(35px)' : 'none',
      }}
    >
      {feature.icon}
    </span>
  </div>
</div>





            {/* Title */}
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
                {t(feature.titleKey)}
            </h3>

            {/* Description (clamped to 2 lines) */}
            <p className="text-gray-600 line-clamp-2">
                {t(feature.descriptionKey)}
            </p>
        </button>
    );
};
