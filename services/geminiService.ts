import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from '../types';

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                resolve(''); // Should not happen with readAsDataURL
            }
        };
        reader.readAsDataURL(file);
    });
    const base64EncodedData = await base64EncodedDataPromise;
    return {
        inlineData: {
            data: base64EncodedData,
            mimeType: file.type,
        },
    };
};

export const extractTransactionsFromFile = async (file: File): Promise<Transaction[]> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const imagePart = await fileToGenerativePart(file);

    const prompt = `
        You are an expert OCR system for financial documents. 
        Analyze the provided bank statement (image or PDF) and extract all individual transactions.
        
        For each transaction, provide the following details:
        - date: The transaction date in YYYY-MM-DD format.
        - description: A concise description of the transaction.
        - amount: The transaction amount as a number. Use negative values for debits/withdrawals/payments and positive values for credits/deposits.
        - notes: Any relevant notes or categorization if available, otherwise leave it as an empty string.

        Ignore any summary sections, advertisements, or non-transactional information. Focus solely on the list of individual transactions.
        Return the data as a JSON array of objects.
    `;

    const transactionSchema = {
        type: Type.OBJECT,
        properties: {
            date: { type: Type.STRING, description: 'Transaction date (YYYY-MM-DD)' },
            description: { type: Type.STRING, description: 'Transaction description' },
            amount: { type: Type.NUMBER, description: 'Transaction amount (negative for debits)' },
            notes: { type: Type.STRING, description: 'Any notes about the transaction' },
        },
        required: ['date', 'description', 'amount']
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: {
                parts: [
                    imagePart,
                    { text: prompt },
                ],
            },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: transactionSchema
                }
            }
        });
        
        const jsonText = response.text.trim();
        const extractedData = JSON.parse(jsonText);

        if (!Array.isArray(extractedData)) {
            throw new Error("API did not return a valid array of transactions.");
        }
        
        // Basic validation of the returned structure
        return extractedData.filter(item => item && typeof item.date === 'string' && typeof item.description === 'string' && typeof item.amount === 'number');

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to process the statement with AI. The document might be unclear or in an unsupported format.");
    }
};
