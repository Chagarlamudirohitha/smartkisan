import React, { useState } from 'react';
import { getSoilHealthAdvisory } from '../../services/geminiService';
import { saveLatestResult, getLatestResult } from '../../services/dbService';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { SoilAdvisory } from '../../types';
import { Spinner } from '../common/Spinner';
import { useTranslation } from 'react-i18next';

interface Status {
    message: string;
    type: 'online' | 'offline-latest' | 'error';
}

export const SoilHealthAdvisory: React.FC = () => {
    const { t, i18n } = useTranslation();

    const [nitrogen, setNitrogen] = useState('');
    const [phosphorus, setPhosphorus] = useState('');
    const [potassium, setPotassium] = useState('');
    const [ph, setPh] = useState('');
    const [advisory, setAdvisory] = useState<SoilAdvisory | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);

    const isOnline = useOnlineStatus();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nitrogen || !phosphorus || !potassium || !ph) {
            setStatus({ message: t('features.soilHealth.errors.missingFields'), type: 'error' });
            return;
        }
        setIsLoading(true);
        setStatus(null);
        setAdvisory(null);
        
        if (isOnline) {
            try {
                const result = await getSoilHealthAdvisory(nitrogen, phosphorus, potassium, ph, i18n.language);
                setAdvisory(result);
                setStatus({ message: t('features.soilHealth.status.online'), type: 'online' });
                await saveLatestResult('soil-health', result);
            } catch (err) {
                setStatus({ message: t('features.soilHealth.errors.failedToGetAdvisory'), type: 'error' });
                console.error(err);
            }
        } else {
            const lastResult = await getLatestResult<SoilAdvisory>('soil-health');
            if (lastResult) {
                setAdvisory(lastResult);
                setStatus({ message: t('features.soilHealth.status.offlineLatest'), type: 'offline-latest' });
            } else {
                setStatus({ message: t('features.soilHealth.errors.noOfflineData'), type: 'error' });
            }
        }

        setIsLoading(false);
    };
    
    const newStyles = {
        formLabel: "block text-sm font-semibold text-gray-600",
        inputGroup: "relative",
        formInput: "bg-gray-50 border border-gray-300 rounded-lg py-3 px-4 pl-12 w-full transition-all duration-300 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200",
        inputIcon: "absolute left-0 top-0 bottom-0 flex items-center pl-4 text-gray-400",
        btnPrimary: "w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-bold py-3 px-4 rounded-lg hover:from-green-700 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform duration-300 ease-in-out hover:scale-105 flex items-center justify-center text-lg disabled:opacity-50"
    };

    return (
        <div>
            <p className="text-center text-gray-600 mb-8">
                {t('features.soilHealth.enterValues')}
            </p>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="nitrogen">{t('features.soilHealth.nitrogen')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-green-600">compost</span></div>
                            <input className={newStyles.formInput} id="nitrogen" value={nitrogen} onChange={e => setNitrogen(e.target.value)} type="number" step="0.1" placeholder={t('features.soilHealth.nitrogenPlaceholder')}/>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="phosphorus">{t('features.soilHealth.phosphorus')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-orange-600">science</span></div>
                            <input className={newStyles.formInput} id="phosphorus" value={phosphorus} onChange={e => setPhosphorus(e.target.value)} type="number" step="0.1" placeholder={t('features.soilHealth.phosphorusPlaceholder')}/>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="potassium">{t('features.soilHealth.potassium')}</label>
                         <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-purple-600">biotech</span></div>
                            <input className={newStyles.formInput} id="potassium" value={potassium} onChange={e => setPotassium(e.target.value)} type="number" step="0.1" placeholder={t('features.soilHealth.potassiumPlaceholder')}/>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className={newStyles.formLabel} htmlFor="ph">{t('features.soilHealth.ph')}</label>
                        <div className={newStyles.inputGroup}>
                            <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-blue-600">water_ph</span></div>
                            <input className={newStyles.formInput} id="ph" value={ph} onChange={e => setPh(e.target.value)} type="number" step="0.1" placeholder={t('features.soilHealth.phPlaceholder')}/>
                        </div>
                    </div>
                </div>
                <div className="mt-8">
                    <button type="submit" disabled={isLoading} className={newStyles.btnPrimary}>
                        {isLoading ? t('features.soilHealth.analyzing') : <><span className="material-symbols-outlined mr-2">science</span>{t('features.soilHealth.getAdvisory')}</>}
                    </button>
                </div>
            </form>

            {status && (
                <p className={`text-center mt-4 text-sm font-semibold ${status.type === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
                    {status.message}
                </p>
            )}

            {isLoading && <Spinner message={t('features.soilHealth.spinnerMessage')}/>}

            {advisory && (
                <div className="space-y-4 mt-6">
                    <div>
                        <h3 className="font-bold text-gray-800">{t('features.soilHealth.soilAnalysis')}</h3>
                        <p className="bg-blue-50 border border-blue-200 p-3 rounded-md text-sm text-blue-800 mt-1">{advisory.analysis}</p>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">{t('features.soilHealth.fertilizerSchedule')}</h3>
                        <ul className="space-y-2 mt-1">
                        {advisory.fertilizerSchedule.map((item, i) => (
                            <li key={i} className="p-3 bg-white rounded-md shadow-sm">
                                <p className="font-semibold text-gray-700">{item.timing}</p>
                                <p className="text-sm text-gray-600">{item.recommendation}</p>
                            </li>
                        ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">{t('features.soilHealth.organicAlternatives')}</h3>
                        <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                            {advisory.organicAlternatives.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};
