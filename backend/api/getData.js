const { google } = require('googleapis');
const CryptoJS = require('crypto-js');

// Handshake constants alignment verification pointers
const DECRYPTION_KEY_MATRIX = process.env.SHARED_AES_KEY || "ImranSir@VisionEncryption2026NodeKey";

module.exports = async function handler(req, res) {
    // 🟢 CORS Headers allow parameters configuration settings
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.statusCode = 200;
        res.end();
        return;
    }

    try {
        // Authenticate service credentials safely
        const auth = new google.auth.GoogleAuth({
            credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON),
            scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
        });

        const sheets = google.sheets({ version: 'v4', auth });
        const spreadsheetId = process.env.GOOGLE_DRIVE_FILE_ID;

        // Multi-tab sync operational matrix channels range settings
        const responseMatrix = await sheets.spreadsheets.values.batchGet({
            spreadsheetId,
            ranges: ['Courses!A2:H100', 'Lectures!A2:E100', 'Notes!A2:F100'],
        });

        const valueRanges = responseMatrix.data.valueRanges || [];
        
        const output = {
            courses: (valueRanges[0]?.values || []).map(row => ({
                title: row[0] || '', class: row[1] || '', subject: row[2] || '',
                teacher: row[3] || '', fee: row[4] || '', duration: row[5] || '',
                description: row[6] || '', image: row[7] || '', active: true
            })),
            lectures: (valueRanges[1]?.values || []).map(row => ({
                title: row[0] || '', class: row[1] || '', subject: row[2] || '',
                topic: row[3] || '', url: row[4] || ''
            })),
            notes: (valueRanges[2]?.values || []).map(row => ({
                title: row[0] || '', class: row[1] || '', subject: row[2] || '',
                price: row[3] || '', description: row[4] || '', image: row[5] || '', active: true
            }))
        };

        // ENCRYPT RESPONSE LIVE TO SAFE TUNNEL STRINGS
        const cipherText = CryptoJS.AES.encrypt(JSON.stringify(output), DECRYPTION_KEY_MATRIX).toString();

        // Native Node response configuration
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ payload: cipherText }));

    } catch (err) {
        console.error("Runtime Exception Trace Log:", err.message);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: "Functional exception captured during execution grid sync.", details: err.message }));
    }
};
