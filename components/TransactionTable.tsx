
import React from 'react';
import { Transaction } from '../types';

interface TransactionTableProps {
    transactions: Transaction[];
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions }) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
        }).format(amount);
    };
    
    return (
        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">
                            Date
                        </th>
                        <th scope="col" className="px-6 py-3">
                            Description
                        </th>
                        <th scope="col" className="px-6 py-3 text-right">
                            Amount
                        </th>
                        <th scope="col" className="px-6 py-3">
                            Notes
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map((transaction, index) => (
                        <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-6 py-4 whitespace-nowrap">
                                {transaction.date}
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                {transaction.description}
                            </td>
                            <td className={`px-6 py-4 text-right font-mono ${transaction.amount < 0 ? 'text-red-500' : 'text-green-500'}`}>
                                {formatCurrency(transaction.amount)}
                            </td>
                            <td className="px-6 py-4">
                                {transaction.notes}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TransactionTable;
