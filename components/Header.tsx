import React from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';

export const Header: React.FC = () => {
    const { t } = useTranslation();

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <header className="bg-white shadow-md">
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                <div className="flex items-center">
                    <span className="material-icons text-green-600 text-3xl">bolt</span>
                    <h1 className="text-2xl font-bold text-gray-800 ml-2">{t('header.title')}</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <nav>
                        <a className="text-gray-600 hover:text-green-600 transition duration-300" href="#">
                            {t('header.nav')}
                        </a>
                    </nav>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => changeLanguage('en')}
                            className={`px-3 py-1 rounded text-sm font-medium transition duration-300 ${
                                i18n.language === 'en'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            EN
                        </button>
                        <button
                            onClick={() => changeLanguage('hi')}
                            className={`px-3 py-1 rounded text-sm font-medium transition duration-300 ${
                                i18n.language === 'hi'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            हिंदी
                        </button>
                        <button
                            onClick={() => changeLanguage('te')}
                            className={`px-3 py-1 rounded text-sm font-medium transition duration-300 ${
                                i18n.language === 'te'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            తెలుగు
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};
