import React, { useState, useEffect } from 'react';
import { FeatureCard } from './FeatureCard';
import { features } from '../constants';
import type { Feature } from '../types';
import { useTranslation } from 'react-i18next';

interface DashboardProps {
    onFeatureSelect: (feature: Feature) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onFeatureSelect }) => {
    const { t } = useTranslation();

    const messages = t('dashboard.welcomeMessages', { returnObjects: true }) as string[];

    const [welcomeText, setWelcomeText] = useState(messages[0]);

    useEffect(() => {
        let index = 0;
        const intervalId = setInterval(() => {
            index = (index + 1) % messages.length;
            setWelcomeText(messages[index]);
        }, 4000);

        return () => clearInterval(intervalId);
    }, []);

    return (
        <>
            {/* Hero Section */}
            <section className="hero-bg text-center py-20 relative flex flex-col items-center justify-center">
                <div className="container mx-auto px-6">
                    <h2 key={welcomeText} className="typing">{welcomeText}</h2>
                    <p className="text-lg md:text-xl text-green-100 mt-6">
                        {t('dashboard.heroSubtitle')}
                    </p>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-6 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
                    {features.map((feature) => (
                        <div key={feature.id} className="w-full max-w-sm mx-auto h-full">
                            <FeatureCard
                                feature={feature}
                                onClick={() => onFeatureSelect(feature)}
                            />
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
};
