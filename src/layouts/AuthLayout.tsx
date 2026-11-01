import { Outlet, Link } from 'react-router-dom';
import { BiblicalFooter } from '../components/common/BiblicalFooter';
import { UtlaLogo } from '../components/common/UtlaLogo';
import { LanguageSelector } from '../components/common/LanguageSelector';
export function AuthLayout({ children }: {
    children?: React.ReactNode;
}) {
    return <div className="min-h-screen flex flex-col bg-gradient-to-br from-utla-navy via-[#0c1b38] to-[#060e1c] text-white"><header className="border-b border-white/10 px-4 sm:px-8 py-4"><div className="max-w-7xl mx-auto flex items-center justify-between gap-3"><Link to="/" aria-label="UTLA inicio"><UtlaLogo size="md" showText textColor="white"/></Link><LanguageSelector /></div></header><main className="flex-1 flex justify-center items-center p-4 sm:p-8">{children || <Outlet />}</main><BiblicalFooter variant="login"/></div>;
}
