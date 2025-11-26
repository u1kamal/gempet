import React from 'react';
import { Home } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  return (
    <nav className="bg-indigo-600 text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold flex items-center gap-2">
          🐾 AutoPetFeeder
        </h1>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('dashboard')}
            className={`p-2 rounded-full hover:bg-indigo-700 ${currentPage === 'dashboard' ? 'bg-indigo-800' : ''}`}
          >
            <Home size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};