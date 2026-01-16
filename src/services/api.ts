
export interface User {
    id: string;
    name: string;
    role: 'student' | 'staff';
}

export interface MenuItem {
    id: string;
    name: string;
    category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
    calories: number;
}

export interface DayMenu {
    date: string; // YYYY-MM-DD
    items: MenuItem[];
}

export interface WastageData {
    date: string;
    amountKg: number;
}

export interface HeadcountData {
    meal: string;
    count: number;
    total: number;
    opt_outs: number;
}

export const api = {
    login: async (email: string, password: string): Promise<User> => {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (!response.ok) {
            throw new Error('Invalid credentials');
        }
        return response.json();
    },

    getDailyMenu: async (): Promise<DayMenu> => {
        const response = await fetch('/api/menu');
        if (!response.ok) {
            throw new Error('Failed to fetch menu');
        }
        return response.json();
    },

    submitOptOut: async (userId: string, mealIds: string[]): Promise<void> => {
        const response = await fetch('/api/opt-out', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, mealIds })
        });
        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            const errorMessage = data.errors ? `${data.message}: ${data.errors.join(', ')}` : (data.message || 'Opt-out failed');
            throw new Error(errorMessage);
        }
    },

    getWastageData: async (): Promise<WastageData[]> => {
        const response = await fetch('/api/dashboard/stats');
        if (!response.ok) {
            throw new Error('Failed to fetch stats');
        }
        return response.json();
    },

    getHeadcount: async (): Promise<HeadcountData[]> => {
        const response = await fetch('/api/headcount');
        if (!response.ok) {
            throw new Error('Failed to fetch headcount');
        }
        return response.json();
    },

    markAttendance: async (userId: string): Promise<{ success: boolean, message: string }> => {
        try {
            const response = await fetch('/api/mark-attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to mark attendance');
            }
            return data;
        } catch (error: any) {
            console.error("Mark attendance error", error);
            throw error;
        }
    }
};
