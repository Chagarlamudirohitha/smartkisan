import React, { useState, useCallback } from 'react';
import { getMarketPrices, reverseGeocode } from '../../services/geminiService';
import { saveLatestResult, getLatestResult } from '../../services/dbService';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { MarketPrice } from '../../types';
import { Spinner } from '../common/Spinner';
import { useTranslation } from 'react-i18next';

interface Status {
    message: string;
    type: 'online' | 'offline-latest' | 'error';
}

// Helper components for displaying results
const TrendIndicator: React.FC<{ trend: 'Rising' | 'Falling' | 'Stable' }> = ({ trend }) => {
    const { t } = useTranslation();
    if (trend === 'Rising') {
        return <span className="text-green-600 flex items-center text-sm font-semibold"><span className="material-symbols-outlined text-base">trending_up</span>&nbsp;{t('features.marketPrices.trends.rising')}</span>;
    }
    if (trend === 'Falling') {
        return <span className="text-red-600 flex items-center text-sm font-semibold"><span className="material-symbols-outlined text-base">trending_down</span>&nbsp;{t('features.marketPrices.trends.falling')}</span>;
    }
    return <span className="text-gray-600 flex items-center text-sm font-semibold"><span className="material-symbols-outlined text-base">trending_flat</span>&nbsp;{t('features.marketPrices.trends.stable')}</span>;
};

const RecommendationBadge: React.FC<{ recommendation: MarketPrice['recommendation'] }> = ({ recommendation }) => {
    const { t } = useTranslation();
    const baseClasses = "px-2 py-1 text-xs font-bold rounded-full inline-block";
    if (recommendation === 'Sell') {
        return <span className={`${baseClasses} bg-green-100 text-green-800`}>{t('features.marketPrices.recommendations.sell')}</span>;
    }
    if (recommendation === 'Hold') {
        return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>{t('features.marketPrices.recommendations.hold')}</span>;
    }
    return <span className={`${baseClasses} bg-blue-100 text-blue-800`}>{t('features.marketPrices.recommendations.transport')}</span>;
};


export const MarketPriceIntelligence: React.FC = () => {
    const { t, i18n } = useTranslation();

    // State declarations
    const [location, setLocation] = useState('');
    const [crop, setCrop] = useState('');
    const [quantity, setQuantity] = useState('');
    const [quality, setQuality] = useState('Grade A');
    const [transport, setTransport] = useState(true);
    const [prices, setPrices] = useState<MarketPrice[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);
    const [isGeolocating, setIsGeolocating] = useState(false);
    const [geoError, setGeoError] = useState<string | null>(null);

    const isOnline = useOnlineStatus();

    // Geolocation handler
    const handleGeolocate = useCallback(() => {
        if (!navigator.geolocation) {
            setGeoError(t('features.marketPrices.errors.geolocationNotSupported'));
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
                    setGeoError(t('features.marketPrices.errors.couldNotDetermineLocation'));
                } finally {
                    setIsGeolocating(false);
                }
            },
            () => {
                setGeoError(t('features.marketPrices.errors.couldNotGetLocation'));
                setIsGeolocating(false);
            },
            { timeout: 10000 }
        );
    }, [t]);

    // Form submission handler
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location || !crop || !quantity) {
            setStatus({ message: t('features.marketPrices.errors.missingFields'), type: 'error' });
            return;
        }
        setIsLoading(true);
        setStatus(null);
        setPrices([]);

        if (isOnline) {
            try {
                const result = await getMarketPrices(location, crop, quantity, quality, transport, i18n.language);
                setPrices(result.prices);
                setStatus({ message: t('features.marketPrices.status.online'), type: 'online' });
                await saveLatestResult('market-prices', result.prices);
            } catch (err) {
                setStatus({ message: t('features.marketPrices.errors.failedToFetch'), type: 'error' });
                console.error(err);
            }
        } else {
            const lastResult = await getLatestResult<MarketPrice[]>('market-prices');
            if (lastResult) {
                setPrices(lastResult);
                setStatus({ message: t('features.marketPrices.status.offlineLatest'), type: 'offline-latest' });
            } else {
                setStatus({ message: t('features.marketPrices.errors.noOfflineData'), type: 'error' });
            }
        }
        
        setIsLoading(false);
    };

    // Calculate best profit for highlighting
    const bestProfitValue = prices.length > 0
        ? Math.max(...prices.map(p => parseFloat(p.netProfit.replace(/[^0-9.-]+/g, "")) || 0))
        : null;

    // Common styling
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
            <p className="text-center text-gray-600 mb-8">{t('features.marketPrices.intro')}</p>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                    {/* Location Input */}
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="location">{t('features.marketPrices.locationLabel')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-blue-500">place</span></div>
                            <input className={newStyles.formInput} id="location" value={location} onChange={e => setLocation(e.target.value)} placeholder={t('features.marketPrices.locationPlaceholder')} type="text"/>
                            <button onClick={handleGeolocate} disabled={isGeolocating || !isOnline} className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50" type="button">
                                {isGeolocating ? <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> : <span className="material-symbols-outlined mr-1 text-base">my_location</span> }
                                {isGeolocating ? "" : t('features.marketPrices.useGPS')}
                            </button>
                        </div>
                        {geoError && <p className="mt-1 text-xs text-red-500">{geoError}</p>}
                    </div>

                    {/* Crop Input */}
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="crop">{t('features.marketPrices.cropLabel')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-green-600">eco</span></div>
                            <input className={newStyles.formInput} id="crop" value={crop} onChange={e => setCrop(e.target.value)} type="text" placeholder={t('features.marketPrices.cropPlaceholder')}/>
                        </div>
                    </div>

                    {/* Quantity Input */}
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="quantity">{t('features.marketPrices.quantityLabel')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-purple-600">scale</span></div>
                            <input className={newStyles.formInput} id="quantity" value={quantity} onChange={e => setQuantity(e.target.value)} type="number" placeholder={t('features.marketPrices.quantityPlaceholder')}/>
                        </div>
                    </div>

                    {/* Quality Select */}
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="quality">{t('features.marketPrices.qualityLabel')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-yellow-600">high_quality</span></div>
                            <select className={newStyles.formSelect} id="quality" value={quality} onChange={e => setQuality(e.target.value)}>
                                <option>{t('features.marketPrices.qualities.gradeA')}</option>
                                <option>{t('features.marketPrices.qualities.gradeB')}</option>
                                <option>{t('features.marketPrices.qualities.gradeC')}</option>
                            </select>
                            <div className={newStyles.selectArrow}><span className="material-symbols-outlined">expand_more</span></div>
                        </div>
                    </div>
                </div>

                {/* Transport Toggle */}
                <div className="mt-6 flex items-center justify-center">
                    <label htmlFor="transport-toggle" className="flex items-center cursor-pointer">
                        <span className="mr-3 text-sm font-semibold text-gray-600">{t('features.marketPrices.transportAvailable')}</span>
                        <div className="relative">
                            <input type="checkbox" id="transport-toggle" className="sr-only" checked={transport} onChange={() => setTransport(!transport)} />
                            <div className="block bg-gray-300 w-14 h-8 rounded-full"></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${transport ? 'transform translate-x-full bg-green-500' : ''}`}></div>
                        </div>
                    </label>
                </div>
                
                {/* Submit Button */}
                <div className="mt-8">
                    <button className={newStyles.btnPrimary} type="submit" disabled={isLoading}>
                        {isLoading ? t('features.marketPrices.fetchingPrices') : <><span className="material-symbols-outlined mr-2">monitoring</span>{t('features.marketPrices.getPrices')}</>}
                    </button>
                </div>
            </form>

            {/* Results Section */}
            {status && (
                <p className={`text-center mt-4 text-sm font-semibold ${status.type === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
                    {status.message}
                </p>
            )}

            {isLoading && <Spinner message={t('features.marketPrices.spinnerMessage')}/>}
            
            {prices.length > 0 && (
                <div className="space-y-4 mt-6">
                    <h3 className="text-lg font-bold text-gray-800 text-center">{t('features.marketPrices.marketAnalysis', { quantity, crop })}</h3>
                    {prices.map((price, index) => {
                        const isBestOption = bestProfitValue !== null && parseFloat(price.netProfit.replace(/[^0-9.-]+/g, "") || "0") === bestProfitValue;
                        return (
                            <div key={index} className={`bg-white p-4 rounded-lg shadow-md border-l-4 ${isBestOption ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}>
                                {isBestOption && <p className="text-xs font-bold text-green-600 mb-1">{t('features.marketPrices.bestOption')}</p>}
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-gray-800">{price.marketName}</h4>
                                        <p className="text-xs text-gray-500">{t('features.marketPrices.lastUpdated')}: {price.lastUpdated}</p>
                                    </div>
                                    <RecommendationBadge recommendation={price.recommendation} />
                                </div>
                                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                                    <div>
                                        <p className="text-xs text-gray-500">{t('features.marketPrices.pricePerQuintal')}</p>
                                        <p className="font-bold text-lg text-green-700">{price.pricePerQuintal}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">{t('features.marketPrices.priceTrend')}</p>
                                        <TrendIndicator trend={price.trend} />
                                    </div>
                                     <div>
                                        <p className="text-xs text-gray-500">{t('features.marketPrices.demand')}</p>
                                        <p className="font-semibold text-gray-800">{price.volumeDemand}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">{t('features.marketPrices.netProfit')}</p>
                                        <p className="font-bold text-lg text-blue-700">{price.netProfit}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};