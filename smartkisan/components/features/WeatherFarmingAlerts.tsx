import React, { useState, useCallback } from 'react';
import { getWeatherAdvisory, reverseGeocode } from '../../services/geminiService';
import { saveLatestResult, getLatestResult } from '../../services/dbService';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { WeatherAdvisory } from '../../types';
import { Spinner } from '../common/Spinner';
import { downloadWeatherAdvisoryPDF } from '../../services/pdfService';
import { useTranslation } from 'react-i18next';

interface Status {
    message: string;
    type: 'online' | 'offline-latest' | 'error';
}

export const WeatherFarmingAlerts: React.FC = () => {
    const { t, i18n } = useTranslation();

    const [location, setLocation] = useState('');
    const [cropType, setCropType] = useState('');
    const [cropStage, setCropStage] = useState('');
    const [additionalInfo, setAdditionalInfo] = useState('');
    const [advisory, setAdvisory] = useState<WeatherAdvisory | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);

    const isOnline = useOnlineStatus();

    const [isGeolocating, setIsGeolocating] = useState(false);
    const [geoError, setGeoError] = useState<string | null>(null);

    const handleGeolocate = useCallback(() => {
        if (!navigator.geolocation) {
            setGeoError(t("weatherAlerts.errors.geolocationNotSupported"));
            return;
        }

        setIsGeolocating(true);
        setGeoError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const locationName = await reverseGeocode(position.coords.latitude, position.coords.longitude);
                    setLocation(locationName);
                } catch (err) {
                    console.error("Reverse geocoding failed:", err);
                    setGeoError(t("weatherAlerts.errors.couldNotDetermineLocation"));
                } finally {
                    setIsGeolocating(false);
                }
            },
            () => {
                setGeoError(t("weatherAlerts.errors.couldNotGetLocation"));
                setIsGeolocating(false);
            },
            { timeout: 10000 }
        );
    }, [t]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location || !cropType || !cropStage) {
            setStatus({ message: t("weatherAlerts.errors.missingFields"), type: 'error'});
            return;
        }
        setIsLoading(true);
        setStatus(null);
        setAdvisory(null);

        if (isOnline) {
            try {
                const result = await getWeatherAdvisory(location, cropType, cropStage, additionalInfo, i18n.language);
                setAdvisory(result);
                setStatus({ message: t("weatherAlerts.status.online"), type: 'online' });
                await saveLatestResult('weather-alerts', result);
            } catch (err) {
                setStatus({ message: t("weatherAlerts.errors.failedToGetAdvisory"), type: 'error' });
                console.error(err);
            }
        } else {
             const lastResult = await getLatestResult<WeatherAdvisory>('weather-alerts');
            if (lastResult) {
                setAdvisory(lastResult);
                setStatus({ message: t("weatherAlerts.status.offlineLatest"), type: 'offline-latest' });
            } else {
                setStatus({ message: t("weatherAlerts.errors.noOfflineData"), type: 'error' });
            }
        }
        
        setIsLoading(false);
    };
    
    const newStyles = {
        formLabel: "block text-sm font-semibold text-gray-600",
        inputGroup: "relative",
        formInput: "bg-gray-50 border border-gray-300 rounded-lg py-3 px-4 pl-12 w-full transition-all duration-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200",
        formSelect: "bg-gray-50 border border-gray-300 rounded-lg py-3 px-4 pl-12 w-full appearance-none transition-all duration-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200",
        formTextarea: "bg-gray-50 border border-gray-300 rounded-lg py-3 px-4 w-full transition-all duration-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200",
        inputIcon: "absolute left-0 top-0 bottom-0 flex items-center pl-4 text-gray-400",
        selectArrow: "absolute right-0 top-0 bottom-0 flex items-center pr-4 text-gray-400 pointer-events-none",
        btnPrimary: "w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-bold py-3 px-4 rounded-lg hover:from-green-700 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform duration-300 ease-in-out hover:scale-105 flex items-center justify-center text-lg disabled:opacity-50"
    };


    /**
     * Safely renders HTML content from a string. It parses the string for bullet points
     * and wraps them in paragraph tags to avoid using dangerouslySetInnerHTML.
     * @param htmlString The string containing the advisory text.
     * @returns A React element with safely rendered content.
     */
    const renderSafeHTML = (htmlString: string) => {
        const parts = htmlString.split(/(\* .*\n?)/g).filter(part => part.trim() !== '');
        return parts.map((part, index) => {
            if (part.startsWith('* ')) {
                return <p key={index} className="mb-1">&bull; {part.substring(2)}</p>;
            }
            return <p key={index}>{part}</p>;
        });
    };

    return (
        <div>
            <p className="text-center text-gray-600 mb-8">{t('features.weatherAlerts.intro')}</p>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="location">{t('features.weatherAlerts.locationLabel')}</label>
                    <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-blue-600">place</span></div>
                        <input className={newStyles.formInput} id="location" value={location} onChange={e => setLocation(e.target.value)} type="text" placeholder={t('features.weatherAlerts.locationPlaceholder')}/>
                        <button onClick={handleGeolocate} disabled={isGeolocating || !isOnline} className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50" type="button">
                            {isGeolocating ? <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> : <span className="material-symbols-outlined mr-1 text-base">my_location</span> }
                            {isGeolocating ? "" : t('features.weatherAlerts.useGPS')}
                        </button>
                    </div>
                    {geoError && <p className="mt-1 text-xs text-red-500">{geoError}</p>}
                </div>
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="crop">{t('features.weatherAlerts.cropTypeLabel')}</label>
                    <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-green-600">eco</span></div>
                        <input className={newStyles.formInput} id="crop" value={cropType} onChange={e => setCropType(e.target.value)} type="text" placeholder={t('features.weatherAlerts.cropTypePlaceholder')}/>
                    </div>
                </div>
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="stage">{t('features.weatherAlerts.cropStageLabel')}</label>
                    <div className={newStyles.inputGroup}>
                         <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-orange-600">yard</span></div>
                        <select className={newStyles.formSelect} id="stage" value={cropStage} onChange={e => setCropStage(e.target.value)}>
                            <option value="" disabled>{t('features.weatherAlerts.selectCropStage')}</option>
                            <option>{t('features.weatherAlerts.stages.sowing')}</option>
                            <option>{t('features.weatherAlerts.stages.germination')}</option>
                            <option>{t('features.weatherAlerts.stages.flowering')}</option>
                            <option>{t('features.weatherAlerts.stages.fruiting')}</option>
                            <option>{t('features.weatherAlerts.stages.harvesting')}</option>
                        </select>
                        <div className={newStyles.selectArrow}><span className="material-symbols-outlined">expand_more</span></div>
                    </div>
                </div>
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="info">{t('features.weatherAlerts.additionalInfoLabel')}</label>
                    <textarea className={newStyles.formTextarea} id="info" value={additionalInfo} onChange={e => setAdditionalInfo(e.target.value)} rows={3} placeholder={t('features.weatherAlerts.additionalInfoPlaceholder')}></textarea>
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={isLoading} className={newStyles.btnPrimary}>
                        {isLoading ? t('features.weatherAlerts.generatingAdvisory') : <><span className="material-symbols-outlined mr-2">cloud_sync</span>{t('features.weatherAlerts.getAdvisory')}</>}
                    </button>
                </div>
            </form>

            {status && (
                <p className={`text-center mt-4 text-sm font-semibold ${status.type === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
                    {status.message}
                </p>
            )}

            {isLoading && <Spinner message="Fetching weather data & generating advisory..."/>}

            {advisory && (
                <div className="space-y-4 mt-6">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-bold text-gray-800">{t('features.weatherAlerts.resultsTitle')}</h3>
                        <button
                            onClick={() => downloadWeatherAdvisoryPDF(advisory, location)}
                            className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">download</span>
                            {t('features.weatherAlerts.downloadPDF')}
                        </button>
                    </div>
                     <div>
                        <h3 className="font-bold text-gray-800">{t('features.weatherAlerts.forecastTitle')}</h3>
                        <p className="bg-yellow-50 border border-yellow-200 p-3 rounded-md text-sm text-yellow-800 mt-1">
                            {advisory.forecastSummary}
                        </p>
                    </div>
                     <div>
                        <h3 className="font-bold text-gray-800">{t('features.weatherAlerts.advisoryTitle')}</h3>
                        <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-sm text-blue-800 mt-1">
                            {renderSafeHTML(advisory.advisory)}
                        </div>
                    </div>
                    {advisory.warnings.length > 0 && (
                        <div>
                            <h3 className="font-bold text-red-800">{t('features.weatherAlerts.warningsTitle')}</h3>
                            <ul className="space-y-2 mt-1">
                            {advisory.warnings.map((warning, i) => (
                                <li key={i} className="p-3 bg-red-100 border border-red-200 text-red-800 rounded-md flex items-start">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    <span>{warning}</span>
                                </li>
                            ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};