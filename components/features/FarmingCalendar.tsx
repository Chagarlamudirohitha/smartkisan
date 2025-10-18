import React, { useState } from 'react';
import { getFarmingCalendar } from '../../services/geminiService';
import { saveLatestResult, getLatestResult } from '../../services/dbService';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { FarmingTask } from '../../types';
import { Spinner } from '../common/Spinner';
import { downloadFarmingCalendarPDF } from '../../services/pdfService';
import { useTranslation } from 'react-i18next';

interface Status {
    message: string;
    type: 'online' | 'offline-latest' | 'error';
}

const iconClasses = "h-6 w-6 text-white";

const TaskIcon: React.FC<{ category: FarmingTask['category'] }> = ({ category }) => {
    const { t } = useTranslation();
    const categoryStyles: Record<FarmingTask['category'], { icon: JSX.Element, bgColor: string }> = {
        'Sowing': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15s4 4 9 4 9-4 9-4m-9-4v4m0 0v4m0-4h4m-4 0H7" /></svg>, bgColor: 'bg-yellow-500' },
        'Irrigation': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.5 3a1 1 0 01-1 1H11v1a3 3 0 11-6 0V4a1 1 0 01-1-1 2 2 0 10-4 0v1a5 5 0 0010 0V3a2 2 0 10-4 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 12c-3.333 3.333-3.333 5 0 5s3.333-1.667 0-5zm5.5-2.5c2.5 2.5 2.5 4.167 0 4.167s-2.5-1.667 0-4.167z" /></svg>, bgColor: 'bg-blue-500' },
        'Fertilization': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, bgColor: 'bg-purple-500' },
        'Pest Control': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>, bgColor: 'bg-red-500' },
        'Harvesting': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547a2 2 0 00-.547 1.806l.477 2.387a6 6 0 00.517 3.86l.158.318a6 6 0 00.517 3.86l2.387.477a2 2 0 001.806.547a2 2 0 00.547-1.806l-.477-2.387a6 6 0 00-.517-3.86l-.158-.318a6 6 0 00-.517-3.86l-2.387-.477z" /></svg>, bgColor: 'bg-green-600' },
        'General': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>, bgColor: 'bg-gray-500' },
    };
    const style = categoryStyles[category] || categoryStyles['General'];

    return (
        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${style.bgColor} border-4 border-slate-50`}>
            {style.icon}
        </div>
    );
};

export const FarmingCalendar: React.FC = () => {
    const { t } = useTranslation();

    const [crop, setCrop] = useState('');
    const [sowingDate, setSowingDate] = useState(new Date().toISOString().split('T')[0]);
    const [landArea, setLandArea] = useState('');
    const [irrigation, setIrrigation] = useState('Drip Irrigation');
    const [fertilizerType, setFertilizerType] = useState('Organic (Compost, Manure)');
    const [pestHistory, setPestHistory] = useState('');
    const [labor, setLabor] = useState('');
    const [tasks, setTasks] = useState<FarmingTask[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);

    const isOnline = useOnlineStatus();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!crop || !sowingDate || !landArea || !labor) {
            setStatus({ message: t('features.farmingCalendar.errors.missingFields'), type: 'error' });
            return;
        }
        setIsLoading(true);
        setStatus(null);
        setTasks([]);

        if (isOnline) {
            try {
                const result = await getFarmingCalendar(crop, sowingDate, landArea, irrigation, fertilizerType, pestHistory, labor);
                setTasks(result.tasks);
                setStatus({ message: t('features.farmingCalendar.status.online'), type: 'online' });
                await saveLatestResult('farming-calendar', result.tasks);
            } catch (err) {
                setStatus({ message: t('features.farmingCalendar.errors.failedToGenerate'), type: 'error' });
                console.error(err);
            }
        } else {
             const lastResult = await getLatestResult<FarmingTask[]>('farming-calendar');
            if (lastResult) {
                setTasks(lastResult);
                setStatus({ message: t('features.farmingCalendar.status.offlineLatest'), type: 'offline-latest' });
            } else {
                setStatus({ message: t('features.farmingCalendar.errors.noOfflineData'), type: 'error' });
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

    return (
        <div>
            <p className="text-center text-gray-600 mb-8">{t('features.farmingCalendar.intro')}</p>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="crop">{t('features.farmingCalendar.cropName')}</label>
                    <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-green-600">eco</span></div>
                        <input className={newStyles.formInput} id="crop" value={crop} onChange={e => setCrop(e.target.value)} type="text" placeholder={t('features.farmingCalendar.cropPlaceholder')}/>
                    </div>
                </div>
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="sowing-date">{t('features.farmingCalendar.sowingDate')}</label>
                    <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-blue-600">event</span></div>
                        <input className={newStyles.formInput} id="sowing-date" value={sowingDate} onChange={e => setSowingDate(e.target.value)} type="date"/>
                    </div>
                </div>
                 <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="landArea">{t('features.farmingCalendar.landArea')}</label>
                    <div className={newStyles.inputGroup}>
                         <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-orange-600">straighten</span></div>
                        <input type="number" id="landArea" value={landArea} onChange={e => setLandArea(e.target.value)} className={newStyles.formInput} placeholder={t('features.farmingCalendar.landAreaPlaceholder')}/>
                    </div>
                </div>
                 <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="labor">{t('features.farmingCalendar.labor')}</label>
                     <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-purple-600">groups</span></div>
                        <input type="number" id="labor" value={labor} onChange={e => setLabor(e.target.value)} className={newStyles.formInput} placeholder={t('features.farmingCalendar.laborPlaceholder')}/>
                    </div>
                </div>
                 <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="irrigation">{t('features.farmingCalendar.irrigation')}</label>
                    <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-blue-500">water_drop</span></div>
                        <select id="irrigation" value={irrigation} onChange={e => setIrrigation(e.target.value)} className={newStyles.formSelect}>
                           <option value="Drip Irrigation">{t('features.farmingCalendar.irrigationOptions.drip')}</option>
                           <option value="Sprinkler Irrigation">{t('features.farmingCalendar.irrigationOptions.sprinkler')}</option>
                           <option value="Canal/Flood Irrigation">{t('features.farmingCalendar.irrigationOptions.canal')}</option>
                           <option value="Rain-fed">{t('features.farmingCalendar.irrigationOptions.rainfed')}</option>
                        </select>
                        <div className={newStyles.selectArrow}><span className="material-symbols-outlined">expand_more</span></div>
                    </div>
                </div>
                <div className="space-y-1">
                    <label className={newStyles.formLabel} htmlFor="fertilizerType">{t('features.farmingCalendar.fertilizerType')}</label>
                    <div className={newStyles.inputGroup}>
                        <div className={newStyles.inputIcon}><span className="material-symbols-outlined text-yellow-600">science</span></div>
                        <select id="fertilizerType" value={fertilizerType} onChange={e => setFertilizerType(e.target.value)} className={newStyles.formSelect}>
                           <option value="Organic (Compost, Manure)">{t('features.farmingCalendar.fertilizerOptions.organic')}</option>
                           <option value="Chemical (Urea, DAP)">{t('features.farmingCalendar.fertilizerOptions.chemical')}</option>
                           <option value="Mixed">{t('features.farmingCalendar.fertilizerOptions.mixed')}</option>
                        </select>
                        <div className={newStyles.selectArrow}><span className="material-symbols-outlined">expand_more</span></div>
                    </div>
                </div>
                <div className="md:col-span-2 space-y-1">
                    <label className={newStyles.formLabel} htmlFor="pestHistory">{t('features.farmingCalendar.pestHistory')}</label>
                    <textarea id="pestHistory" value={pestHistory} onChange={e => setPestHistory(e.target.value)} rows={3} className={newStyles.formTextarea} placeholder={t('features.farmingCalendar.pestHistoryPlaceholder')}></textarea>
                </div>
                <div className="md:col-span-2 pt-2">
                    <button type="submit" disabled={isLoading} className={newStyles.btnPrimary}>
                        {isLoading ? t('features.farmingCalendar.generatingCalendar') : <><span className="material-symbols-outlined mr-2">calendar_month</span>{t('features.farmingCalendar.generateCalendar')}</>}
                    </button>
                </div>
            </form>

            {status && (
                <p className={`text-center mt-4 text-sm font-semibold ${status.type === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
                    {status.message}
                </p>
            )}

            {isLoading && <Spinner message={t('features.farmingCalendar.spinnerMessage')}/>}

            {tasks.length > 0 && (
                <div className="space-y-2 mt-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-800">{t('features.farmingCalendar.scheduleTitle', { crop })}</h3>
                         <button
                            onClick={() => downloadFarmingCalendarPDF(tasks, crop)}
                            className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">download</span>
                            {t('features.farmingCalendar.downloadPDF')}
                        </button>
                    </div>
                    <div className="border-l-4 border-slate-200 ml-5 pt-4">
                        {tasks.map((task, index) => (
                            <div key={index} className="relative mb-6">
                                <div className="absolute -left-[28px] top-0">
                                     <TaskIcon category={task.category} />
                                </div>
                                <div className={`ml-10 p-4 bg-white rounded-lg shadow-md ${task.isCritical ? 'border-l-4 border-red-500' : 'border-l-4 border-green-500'}`}>
                                    <p className="font-bold text-gray-700">{task.timeline}</p>
                                    <div className="flex justify-between items-center">
                                    <h4 className="font-semibold text-gray-800 text-lg">{t(`features.farmingCalendar.tasks.${task.taskName}`, task.taskName)}</h4>
                                         {task.isCritical && (
                                            <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full">{t('features.farmingCalendar.critical')}</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{t(`features.farmingCalendar.descriptions.${task.description}`, task.description)}</p>
                                    {task.resources.length > 0 && (
                                      <div className="mt-3 pt-3 border-t border-slate-200">
                                        <h5 className="text-xs font-bold text-gray-500 uppercase">{t('features.farmingCalendar.resourcesNeeded')}</h5>
                                        <ul className="list-disc list-inside text-sm text-gray-600 mt-1 space-y-1">
                                          {task.resources.map((res, i) => <li key={i}>{t(`features.farmingCalendar.resources.${res}`, res)}</li>)}
                                        </ul>
                                      </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};