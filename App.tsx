
import React, { useState, useCallback } from 'react';
import { Transaction } from './types';
import { extractTransactionsFromFile } from './services/geminiService';
import FileUpload from './components/FileUpload';
import TransactionTable from './components/TransactionTable';
import Spinner from './components/Spinner';
import { DownloadIcon } from './components/icons/DownloadIcon';

const App: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileSelect = (selectedFile: File) => {
        setFile(selectedFile);
        setTransactions([]);
        setError(null);
    };

    const handleProcessStatement = useCallback(async () => {
        if (!file) {
            setError('Please select a file first.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setTransactions([]);

        try {
            const extractedData = await extractTransactionsFromFile(file);
            setTransactions(extractedData);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred during processing.');
        } finally {
            setIsLoading(false);
        }
    }, [file]);

    const handleDownloadCsv = () => {
        if (transactions.length === 0) return;

        const headers = ['Date', 'Description', 'Amount', 'Notes'];
        const csvContent = [
            headers.join(','),
            ...transactions.map(t => [
                `"${t.date.replace(/"/g, '""')}"`,
                `"${t.description.replace(/"/g, '""')}"`,
                t.amount,
                `"${(t.notes || '').replace(/"/g, '""')}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.href) {
            URL.revokeObjectURL(link.href);
        }
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', 'transactions.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
            <main className="container mx-auto px-4 py-8 md:py-12">
                <header className="text-center mb-8 md:mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
                        Bank Statement OCR
                    </h1>
                    <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Effortlessly extract transactions from your bank statements. Upload an image or PDF to get started.
                    </p>
                </header>

                <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 md:p-8">
                    <FileUpload onFileSelect={handleFileSelect} />
                    
                    <div className="mt-6">
                        <button
                            onClick={handleProcessStatement}
                            disabled={!file || isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out flex items-center justify-center shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                        >
                            {isLoading ? (
                                <>
                                    <Spinner />
                                    Processing...
                                </>
                            ) : (
                                'Extract Transactions'
                            )}
                        </button>
                    </div>

                    {error && (
                        <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 rounded-lg" role="alert">
                            <p className="font-bold">Error</p>
                            <p>{error}</p>
                        </div>
                    )}
                </div>

                {transactions.length > 0 && (
                    <div className="mt-12 max-w-5xl mx-auto">
                         <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300">Extracted Transactions</h2>
                            <button
                                onClick={handleDownloadCsv}
                                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center gap-2 shadow-sm"
                            >
                                <DownloadIcon />
                                Download CSV
                            </button>
                        </div>
                        <TransactionTable transactions={transactions} />
                    </div>
                )}
            </main>
             <footer className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
                <p>Powered by Google Gemini API</p>
            </footer>
        </div>
    );
};

export default App;
