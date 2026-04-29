import { Outlet } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import Sidebar from '../components/ui/Sidebar';

export default function AdminLayout() {
    return (
        <div className="min-h-screen bg-[#f7f4ef] text-[#1a1a1a] flex">
            <Sidebar />
            <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-[#fdfbf8] text-[#1a1a1a]">
                <Navbar />
                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

