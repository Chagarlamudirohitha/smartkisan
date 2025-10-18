import React, { useState, useCallback } from 'react';
import { getCropRecommendations, reverseGeocode } from '../../services/geminiService';
import { saveLatestResult, getLatestResult, getOfflineRecommendation } from '../../services/dbService';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { Crop } from '../../types';
import { Spinner } from '../common/Spinner';
import { useTranslation } from 'react-i18next';

// Defines the structure for status messages shown to the user.
interface Status {
    message: string;
    type: 'online' | 'offline-latest' | 'offline-fallback' | 'error';
}

export const CropRecommendation: React.FC = () => {
    const { t, i18n } = useTranslation();

    const [location, setLocation] = useState('');
    const [soilType, setSoilType] = useState('');
    const [landSize, setLandSize] = useState('');
    const [season, setSeason] = useState('');
    const [recommendations, setRecommendations] = useState<Crop[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);
    
    const isOnline = useOnlineStatus();

    const [isGeolocating, setIsGeolocating] = useState(false);
    const [geoError, setGeoError] = useState<string | null>(null);

    const handleGeolocate = useCallback(() => {
        if (!navigator.geolocation) {
            setGeoError(t('features.weatherAlerts.errors.geolocationNotSupported'));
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
                    setGeoError(t('features.weatherAlerts.errors.couldNotDetermineLocation'));
                } finally {
                    setIsGeolocating(false);
                }
            },
            () => {
                setGeoError(t('features.weatherAlerts.errors.couldNotGetLocation'));
                setIsGeolocating(false);
            },
            { timeout: 10000 }
        );
    }, [t]);

    /**
     * Main handler for form submission. It checks the network status
     * and decides whether to fetch data from the online API or from the local IndexedDB.
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location || !landSize || !soilType || !season) {
            setStatus({ message: t('features.weatherAlerts.errors.missingFields'), type: 'error' });
            return;
        }
        setIsLoading(true);
        setStatus(null);
        setRecommendations([]);

        if (isOnline) {
            // ONLINE workflow: Fetch from AI and save to DB.
            try {
                const result = await getCropRecommendations(location, soilType, landSize, season, i18n.language);
                setRecommendations(result.crops);
                setStatus({ message: t('features.weatherAlerts.status.online'), type: 'online' });
                // Save the fresh result to IndexedDB for later offline use.
                await saveLatestResult('crop-recommendation', result.crops);
            } catch (err) {
                console.error("Online API failed, falling back to offline.", err);
                // If the online API fails, immediately try the offline workflow as a fallback.
                await handleOfflineSearch();
            }
        } else {
            // OFFLINE workflow: Fetch from IndexedDB.
            await handleOfflineSearch();
        }

        setIsLoading(false);
    };
    
    /**
     * Handles the logic for retrieving data in offline mode.
     * It follows a two-step fallback process.
     */
    const handleOfflineSearch = async () => {
        // 1. Try to get the latest result saved from a previous online session.
        const latestResult = await getLatestResult<Crop[]>('crop-recommendation');
        if (latestResult && latestResult.length > 0) {
            setRecommendations(latestResult);
            setStatus({ message: t('features.weatherAlerts.status.offlineLatest'), type: 'offline-latest' });
            return;
        }

        // 2. If no latest result, use the pre-computed rule-based dataset.
        const offlineResult = await getOfflineRecommendation<Crop[]>('crop-recommendation', soilType);
        if (offlineResult && offlineResult.length > 0) {
            setRecommendations(offlineResult);
            setStatus({ message: t('features.weatherAlerts.status.offlineFallback'), type: 'offline-fallback' });
            return;
        }

        // 3. If nothing is found in the database, inform the user.
        setStatus({ message: t('features.weatherAlerts.errors.noOfflineData'), type: 'error' });
    };

    const newStyles = {
        formLabel: "block text-sm font-semibold text-gray-600",
        inputGroup: "relative",
        formInput: "bg-gray-50 border border-gray-300 rounded-lg py-3 px-4 pl-12 w-full transition-all duration-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200",
        formSelect: "bg-gray-50 border border-gray-300 rounded-lg py-3 px-4 pl-12 w-full appearance-none transition-all duration-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200",
        inputIcon: "absolute left-0 top-0 bottom-0 flex items-center pl-4 text-gray-400",
        selectArrow: "absolute right-0 top-0 bottom-0 flex items-center pr-4 text-gray-400 pointer-events-none",
        btnPrimary: "w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-bold py-3 px-4 rounded-lg hover:from-green-700 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform duration-300 ease-in-out hover:scale-105 flex items-center justify-center text-lg disabled:opacity-50"
    };

    return (
        <div>
            <p className="text-center text-gray-600 mb-8">{t('features.cropRecommendation.enterDetails')}</p>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="location">{t('features.cropRecommendation.location')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}>
                                <span className="material-symbols-outlined text-blue-500">place</span>
                            </div>
                            <input className={newStyles.formInput} id="location" value={location} onChange={e => setLocation(e.target.value)} placeholder={t('features.cropRecommendation.locationPlaceholder')} type="text"/>
                            <button onClick={handleGeolocate} disabled={isGeolocating || !isOnline} className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50" type="button">
                                {isGeolocating ? <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> : <span className="material-symbols-outlined mr-1 text-base">my_location</span> }
                                {isGeolocating ? "" : t('features.cropRecommendation.useGPS')}
                            </button>
                        </div>
                         {geoError && <p className="mt-1 text-xs text-red-500">{geoError}</p>}
                    </div>
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="season">{t('features.cropRecommendation.season')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}>
                                <span className="material-symbols-outlined text-orange-500">thermostat</span>
                            </div>
                            <select className={newStyles.formSelect} id="season" value={season} onChange={e => setSeason(e.target.value)}>
                                <option value="" disabled>{t('features.cropRecommendation.selectSeason')}</option>
                                <option>{t('features.cropRecommendation.seasons.kharif')}</option>
                                <option>{t('features.cropRecommendation.seasons.rabi')}</option>
                                <option>{t('features.cropRecommendation.seasons.zaid')}</option>
                            </select>
                            <div className={newStyles.selectArrow}>
                                <span className="material-symbols-outlined">expand_more</span>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="soil-type">{t('features.cropRecommendation.soilType')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}>
                                <span className="material-symbols-outlined" style={{color: '#795548'}}>texture</span>
                            </div>
                            <select className={newStyles.formSelect} id="soil-type" value={soilType} onChange={e => setSoilType(e.target.value)}>
                                <option value="" disabled>{t('features.cropRecommendation.selectSoilType')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.loamy')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.clay')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.sandy')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.silty')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.alluvial')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.black')}</option>
                                <option>{t('features.cropRecommendation.soilTypes.red')}</option>
                            </select>
                            <div className={newStyles.selectArrow}>
                                <span className="material-symbols-outlined">expand_more</span>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="land-size">{t('features.cropRecommendation.landSize')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}>
                                <span className="material-symbols-outlined text-gray-500">straighten</span>
                            </div>
                            <input className={newStyles.formInput} id="land-size" value={landSize} onChange={e => setLandSize(e.target.value)} placeholder={t('features.cropRecommendation.landSizePlaceholder')} step="0.1" type="number"/>
                        </div>
                    </div>
                </div>
                <div className="mt-8">
                    <button className={newStyles.btnPrimary} type="submit" disabled={isLoading}>
                        {isLoading ? t('features.cropRecommendation.gettingRecommendations') : <> <span className="material-symbols-outlined mr-2">eco</span> {t('features.cropRecommendation.getRecommendations')} </>}
                    </button>
                </div>
            </form>

            {status && (
                <p className={`text-center mt-4 text-sm font-semibold ${status.type === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
                    {status.message}
                </p>
            )}
            
            {isLoading && <Spinner message={t('features.cropRecommendation.spinnerMessage')}/>}
            
            {recommendations.length > 0 && (
                <div className="space-y-4 mt-6">
                    <h3 className="text-lg font-bold text-gray-800">{t('features.cropRecommendation.topRecommendations')}</h3>
                    {recommendations.map((crop, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg shadow">
                            <h4 className="font-bold text-green-700">{index + 1}. {crop.cropName}</h4>
                            <p className="text-sm text-gray-600 mt-1"><strong className="text-gray-800">{t('features.cropRecommendation.reasoning')}:</strong> {crop.reasoning}</p>
                            <div className="flex justify-between text-sm mt-2">
                                <span><strong>{t('features.cropRecommendation.yield')}:</strong> {crop.expectedYield}</span>
                                <span><strong>{t('features.cropRecommendation.profit')}:</strong> {crop.profitMargin}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
