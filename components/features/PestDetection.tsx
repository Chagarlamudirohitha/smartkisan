import React, { useState, useCallback } from 'react';
import { analyzePlantDisease } from '../../services/geminiService';
import { saveLatestResult, getLatestResult } from '../../services/dbService';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { PestAnalysis } from '../../types';
import { Spinner } from '../common/Spinner';
import { downloadPestAnalysisPDF } from '../../services/pdfService';
import { useTranslation } from 'react-i18next';

interface Status {
    message: string;
    type: 'online' | 'offline-latest' | 'error';
}

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

export const PestDetection: React.FC = () => {
    const { t, i18n } = useTranslation();
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<PestAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);

    const isOnline = useOnlineStatus();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysis(null);
            setStatus(null);
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        setAnalysis(null);
    };

    const handleAnalyze = useCallback(async () => {
        if (!imageFile) {
            setStatus({ message: t('features.pestDetection.errors.selectImageFirst'), type: 'error' });
            return;
        }
        setIsLoading(true);
        setStatus(null);
        setAnalysis(null);

        if (isOnline) {
            try {
                const imagePart = await fileToGenerativePart(imageFile);
                const result = await analyzePlantDisease(imagePart.inlineData, i18n.language);
                setAnalysis(result);
                setStatus({ message: t('features.pestDetection.status.online'), type: 'online' });
                await saveLatestResult('pest-detection', result);
            } catch (err) {
                setStatus({ message: t('features.pestDetection.errors.failedToAnalyze'), type: 'error' });
                console.error(err);
            }
        } else {
            setStatus({ message: t('features.pestDetection.errors.cannotAnalyzeOffline'), type: 'error' });
        }
        
        setIsLoading(false);
    }, [imageFile, isOnline, t]);

    const viewLastResult = useCallback(async () => {
        setIsLoading(true);
        setStatus(null);
        const lastAnalysis = await getLatestResult<PestAnalysis>('pest-detection');
        if (lastAnalysis) {
            setAnalysis(lastAnalysis);
            setStatus({ message: t('features.pestDetection.status.offlineLatest'), type: 'offline-latest' });
        } else {
            setStatus({ message: t('features.pestDetection.errors.noSavedAnalysis'), type: 'error' });
        }
        setIsLoading(false);
    }, [t]);
    
    const newStyles = {
        btnPrimary: "w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-bold py-3 px-4 rounded-lg hover:from-green-700 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform duration-300 ease-in-out hover:scale-105 flex items-center justify-center text-lg disabled:opacity-50",
        btnSecondary: "w-full bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-transform duration-300 ease-in-out hover:scale-105 flex items-center justify-center text-lg disabled:opacity-50"
    };

    return (
        <div>
            <p className="text-center text-gray-600 mb-6">{t('features.pestDetection.instructions')}</p>
            
            <div className="mb-6">
                 <label htmlFor="plant-image" className={`
                    w-full flex justify-center items-center flex-col px-6 py-10
                    bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg 
                    cursor-pointer hover:border-green-500 hover:bg-green-50 transition-colors
                    ${previewUrl ? 'p-2' : ''}
                `}>
                    {previewUrl ? (
                         <div className="relative w-full max-w-sm mx-auto">
                            <img src={previewUrl} alt={t('features.pestDetection.plantPreviewAlt')} className="max-h-56 w-full object-contain rounded-lg" />
                             <button
                                onClick={handleRemoveImage}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                aria-label={t('features.pestDetection.removeImage')}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    ) : (
                       <>
                            <span className="material-symbols-outlined text-5xl text-gray-400">add_a_photo</span>
                            <span className="mt-2 text-sm font-semibold text-gray-600">{t('features.pestDetection.clickToUpload')}</span>
                            <span className="mt-1 text-xs text-gray-500">PNG, JPG, or WEBP</span>
                       </>
                    )}
                </label>
                <input type="file" id="plant-image" accept="image/*" onChange={handleFileChange} className="hidden" />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={handleAnalyze} disabled={!imageFile || isLoading || !isOnline} className={newStyles.btnPrimary}>
                    {isLoading ? t('features.pestDetection.analyzing') : <><span className="material-symbols-outlined mr-2">bug_report</span>{t('features.pestDetection.analyzeButton')}</>}
                </button>
                {!isOnline && (
                    <button onClick={viewLastResult} disabled={isLoading} className={newStyles.btnSecondary}>
                        <span className="material-symbols-outlined mr-2">history</span>{t('features.pestDetection.viewLastResult')}
                    </button>
                )}
            </div>

            {status && (
                <p className={`text-center mt-4 text-sm font-semibold ${status.type === 'error' ? 'text-red-600' : 'text-gray-700'}`}>
                    {status.message}
                </p>
            )}

            {isLoading && <Spinner message={t('features.pestDetection.spinnerMessage')}/>}

            {analysis && (
                <div className="space-y-4 mt-6">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-bold text-gray-800">{t('features.pestDetection.analysisResults')}</h3>
                        {previewUrl && (
                             <button
                                onClick={() => downloadPestAnalysisPDF(analysis, previewUrl)}
                                className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-sm">download</span>
                                {t('features.pestDetection.downloadPDF')}
                            </button>
                        )}
                    </div>
                     <div className={`p-4 rounded-lg ${analysis.issueName === 'Healthy' ? 'bg-green-100' : 'bg-red-100'}`}>
                        <h3 className={`text-lg font-bold ${analysis.issueName === 'Healthy' ? 'text-green-800' : 'text-red-800'}`}>
                            {t('features.pestDetection.analysisResult')}: {analysis.issueName}
                        </h3>
                        <p className={`mt-1 text-sm ${analysis.issueName === 'Healthy' ? 'text-green-700' : 'text-red-700'}`}>
                            {analysis.description}
                        </p>
                    </div>

                    {analysis.issueName !== 'Healthy' && (
                        <>
                            <div>
                                <h4 className="font-bold text-gray-800">{t('features.pestDetection.organicTreatments')}</h4>
                                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                                    {analysis.organicTreatment.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800">{t('features.pestDetection.chemicalTreatments')}</h4>
                                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                                    {analysis.chemicalTreatment.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800">{t('features.pestDetection.preventiveMeasures')}</h4>
                                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                                    {analysis.preventiveMeasures.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
