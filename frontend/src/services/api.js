const API_URL = 'http://127.0.0.1:8000';

const getHeaders = (token, isFormData = false) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isFormData) headers['Content-Type'] = 'application/json';
    return headers;
};

export const api = {
    async login(username, password) {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        const res = await fetch(`${API_URL}/token`, {
            method: 'POST',
            body: formData,
        });
        if (!res.ok) throw new Error('Login failed');
        return res.json();
    },

    async register(email, password) {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || 'Registration failed');
        }
        return res.json();
    },

    async getChats(token) {
        if (!token) return [];
        const res = await fetch(`${API_URL}/chats`, {
            headers: getHeaders(token)
        });
        if (!res.ok) throw new Error('Failed to fetch chats');
        return res.json();
    },

    async sendMessage(token, message, chatId) {
        const payload = { message };
        if (chatId) payload.chat_id = chatId;

        const res = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: getHeaders(token),
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Failed to send message');
        return res.json();
    },

    async sendImageMessage(token, file, message, chatId) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('message', message);
        if (chatId) formData.append('chat_id', chatId);

        const res = await fetch(`${API_URL}/chat-with-image`, {
            method: 'POST',
            headers: getHeaders(token, true),
            body: formData
        });
        if (!res.ok) throw new Error('Failed to send image');
        return res.json();
    }
};
