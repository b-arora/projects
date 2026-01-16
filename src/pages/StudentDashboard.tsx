import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { DayMenu } from '../services/api';
import { Utensils, Award, LogOut, CheckCircle, XCircle, QrCode } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import QRCode from "react-qr-code";

const StudentDashboard: React.FC = () => {
    const [menu, setMenu] = useState<DayMenu | null>(null);
    const [optedOut, setOptedOut] = useState<string[]>([]);
    const navigate = useNavigate();
    const [user] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));

    useEffect(() => {
        api.getDailyMenu().then(setMenu);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const toggleOptOut = (mealId: string) => {
        if (optedOut.includes(mealId)) {
            setOptedOut(optedOut.filter(id => id !== mealId));
        } else {
            setOptedOut([...optedOut, mealId]);
        }
    };

    const confirmOptOut = async () => {
        try {
            await api.submitOptOut(user.id, optedOut);
            alert('Preferences saved!');
        } catch (err: any) {
            alert(err.message);
        }
    };

    if (!menu) return <div className="p-8 text-center">Loading menu...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm border-b border-gray-100 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Utensils className="text-primary w-6 h-6" />
                    <h1 className="text-xl font-bold text-gray-800">Student Dashboard</h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-600">Hello, {user.name}</span>
                    <button onClick={handleLogout} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto p-6">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Daily Menu</h2>
                    <p className="text-gray-500">{new Date(menu.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>

                {/* QR Code Section */}
                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8 flex flex-col md:flex-row items-center gap-8">
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                        <QRCode value={user.id || "unknown"} size={160} viewBox={`0 0 256 256`} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <QrCode className="w-6 h-6 text-primary" />
                            Attendance Token
                        </h2>
                        <p className="text-gray-600 mt-2 max-w-md">
                            Show this QR code to the mess staff to mark your attendance for the current meal.
                            Your User ID is: <span className="font-mono font-bold bg-gray-100 px-2 py-0.5 rounded text-primary">{user.id}</span>
                        </p>
                    </div>
                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {menu.items.map((item) => {
                        const isOptedOut = optedOut.includes(item.id);
                        return (
                            <div key={item.id} className={`bg-white rounded-xl shadow-md border-2 transition-all ${isOptedOut ? 'border-red-200 bg-red-50' : 'border-transparent hover:border-primary/30'}`}>
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full uppercase tracking-wider">
                                            {item.category}
                                        </span>
                                        <button
                                            onClick={() => toggleOptOut(item.id)}
                                            className={`p-1 rounded-full transition-colors ${isOptedOut ? 'text-red-500 bg-red-100' : 'text-gray-400 hover:text-red-500 hover:bg-gray-100'}`}
                                            title={isOptedOut ? "Opt-in" : "Opt-out"}
                                        >
                                            {isOptedOut ? <XCircle className="w-6 h-6" /> : <Award className="w-6 h-6 rotate-180" />}
                                            {/* Using Award as a placeholder/icon logic, effectively opt-out is "negating" consumption */}
                                        </button>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-800 mb-1">{item.name}</h3>
                                    <p className="text-sm text-gray-500">{item.calories} kCal</p>

                                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                                        <span className={`text-sm font-medium ${isOptedOut ? 'text-red-600' : 'text-green-600'}`}>
                                            {isOptedOut ? 'Opted Out' : 'Active'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="fixed bottom-6 right-6">
                    <button
                        onClick={confirmOptOut}
                        className="bg-primary hover:bg-green-500 text-white font-bold py-3 px-6 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 flex items-center gap-2"
                    >
                        <CheckCircle className="w-5 h-5" />
                        Save Preferences
                    </button>
                </div>
            </main>
        </div>
    );
};

export default StudentDashboard;
