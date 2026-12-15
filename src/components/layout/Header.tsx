
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../Logo';
import { HeaderControls } from '../navigation/HeaderControls';
import { MobileNavigation } from '../navigation/MobileNavigation';
import { DesktopNavigation } from '../navigation/DesktopNavigation';
import { RoleSwitcher } from '../auth/RoleSwitcher';
import { GlobalSearchPalette } from '../search/GlobalSearchPalette';
import { useAuth } from '@/context/AuthContext';

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleSearchNavigate = (hit: { kind: string; id: string }) => {
    if (hit.kind === 'patient') navigate(`/institution/patients?patient=${hit.id}`);
    else if (hit.kind === 'invoice') navigate(`/billing?invoice=${hit.id}`);
    else if (hit.kind === 'appointment') navigate(`/appointments?highlight=${hit.id}`);
    else if (hit.kind === 'queue') navigate(`/institution-dashboard?tab=queue&token=${hit.id}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-background border-b w-full">
      <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-6 min-w-0">
          <div className="logo-link flex-shrink-0 cursor-pointer" role="link" tabIndex={0} aria-label="Go to home page" onClick={() => navigate('/')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('/'); } }}>
            <Logo />
          </div>
          <DesktopNavigation />
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          {isAuthenticated && <GlobalSearchPalette onNavigate={handleSearchNavigate} />}
          {isAuthenticated && <RoleSwitcher />}
          <HeaderControls 
            isMenuOpen={isMenuOpen} 
            setIsMenuOpen={setIsMenuOpen} 
            navigate={navigate} 
          />
        </div>
      </div>

      {isMenuOpen && (
        <MobileNavigation setIsMenuOpen={setIsMenuOpen} navigate={navigate} />
      )}
    </header>
  );
};
