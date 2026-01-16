import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { WastageData } from '../services/api';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import type { ChartOptions, ChartData } from 'chart.js';
import { LayoutDashboard, LogOut, TrendingDown, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface HeadcountData {
    meal: string;
    count: number;
    total: number;
    opt_outs: number;
}

const StaffDashboard: React.FC = () => {
    const [wastage, setWastage] = useState<WastageData[]>([]);
    const [headcount, setHeadcount] = useState<HeadcountData[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        api.getWastageData().then(setWastage);
        api.getHeadcount().then(setHeadcount);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const chartData: ChartData<'line'> = {
        labels: wastage.map(d => d.date),
        datasets: [
            {
                label: 'Food Wastage (kg)',
                data: wastage.map(d => d.amountKg),
                borderColor: 'rgb(251, 146, 60)', // Orange-400
                backgroundColor: 'rgba(251, 146, 60, 0.5)',
                tension: 0.4,
                fill: true,
            },
        ],
    };

    const chartOptions: ChartOptions<'line'> = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
            },
            title: {
                display: false,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0,0,0,0.05)',
                }
            },
            x: {
                grid: {
                    display: false,
                }
            }
        }
    };

    const totalWastage = wastage.reduce((acc, curr) => acc + curr.amountKg, 0);
    const avgWastage = wastage.length ? Math.round(totalWastage / wastage.length) : 0;

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm border-b border-gray-100 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <LayoutDashboard className="text-secondary w-6 h-6" />
                    <h1 className="text-xl font-bold text-gray-800">Staff Dashboard</h1>
                </div>
                <button onClick={handleLogout} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                    <LogOut className="w-5 h-5" />
                </button>
            </nav>

            <main className="max-w-6xl mx-auto p-6">

                {/* Headcount Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {headcount.map((item) => (
                        <div key={item.meal} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{item.meal} Headcount</p>
                                <p className="text-2xl font-bold text-gray-800">{item.count} <span className="text-sm text-gray-400 font-normal">/ {item.total}</span></p>
                                <p className="text-xs text-red-500">{item.opt_outs} Opted Out</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="p-3 bg-red-100 rounded-full text-red-600">
                            <TrendingDown className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Wastage (7 Days)</p>
                            <p className="text-2xl font-bold text-gray-800">{totalWastage} kg</p>
                        </div>
                    </div>
                    {/* Placeholder for more stats */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="p-3 bg-orange-100 rounded-full text-orange-600">
                            <TrendingDown className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Avg Daily Wastage</p>
                            <p className="text-2xl font-bold text-gray-800">{avgWastage} kg</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800">Wastage Analysis</h2>
                        <select className="border border-gray-200 rounded-lg px-3 py-1 text-sm text-gray-600 outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>
                    <div className="h-96 w-full">
                        <Line options={chartOptions} data={chartData} />
                    </div>
                </div>

            </main>
        </div>
    );
};

export default StaffDashboard;
