import { put } from '@vercel/blob';

const ALLOWED_ORIGIN = 'https://eternal587.github.io';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Vary', 'Origin');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    try {
        const choiceData = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        const safeName = String(choiceData.playerName || 'player').replace(/[^a-zA-Z0-9_-]/g, '_');
        const pathname = `responses/${safeName}-${Date.now()}.json`;

        const blob = await put(pathname, JSON.stringify(choiceData, null, 2), {
            access: 'private',
            contentType: 'application/json'
        });

        return res.status(200).json({ ok: true, pathname: blob.pathname });
    } catch (error) {
        return res.status(500).json({ ok: false, error: 'Failed to store response JSON' });
    }
}