import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { InstitutionalHeader } from '../components/common/InstitutionalHeader';
import { RoleSidebar } from '../components/common/RoleSidebar';
import { BiblicalFooter } from '../components/common/BiblicalFooter';

interface DashboardLayoutProps {
  bannerTitle?: string;
  subBanner?: string;
  children?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  bannerTitle,
  subBanner,
  children,
}) => {
  const [navOpen,setNavOpen]=useState(false);
  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800">
      {/* Top Header */}
      <InstitutionalHeader bannerTitle={bannerTitle} subBanner={subBanner} />

      <button type="button" className="md:hidden no-print flex items-center gap-2 px-4 py-3 text-sm font-semibold" aria-expanded={navOpen} aria-controls="portal-navigation" onClick={()=>setNavOpen(!navOpen)}>{navOpen?<X size={18}/>:<Menu size={18}/>} Menú</button>
      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div id="portal-navigation" className={`${navOpen ? 'block' : 'hidden'} md:block no-print`} onClick={()=>setNavOpen(false)}><RoleSidebar /></div>

        {/* Content Viewport */}
        <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#F8FAFC]">
          <div className="max-w-[1600px] mx-auto">
            {children || <Outlet />}
          </div>
        </main>
      </div>

      {/* Scripture and Institutional Pillars Footer */}
      <BiblicalFooter variant="dashboard" />
    </div>
  );
};
