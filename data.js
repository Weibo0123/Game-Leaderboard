// data.js - localStorage data layer

const STORAGE_KEY = 'gamingLeagueData';

const dataSdk = {
    getAll() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    },

    save(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },

    create(record) {
        const data = this.getAll();
        const newRecord = {
            ...record,
            __backendId: crypto.randomUUID(),
            created_at: new Date().toISOString()
        };
        data.push(newRecord);
        this.save(data);
        return { isOk: true, record: newRecord };
    },

    update(record) {
        const data = this.getAll();
        const idx = data.findIndex(r => r.__backendId === record.__backendId);
        if (idx === -1) return { isOk: false };
        data[idx] = { ...record };
        this.save(data);
        return { isOk: true };
    },

    delete(record) {
        const data = this.getAll();
        const filtered = data.filter(r => r.__backendId !== record.__backendId);
        this.save(filtered);
        return { isOk: true };
    }
};
