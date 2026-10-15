import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { UserRole } from '@/types/database';
import { ShieldAlert, ArrowLeft, ArrowRight } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, role, switchRole } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const isAuthorized = user && allowedRoles.includes(role);

  if (!isAuthorized) {
    const targetRole = allowedRoles[0];
    const handleSwitch = () => {
      switchRole(targetRole);
      if (targetRole === 'admin') navigate('/admin/dashboard');
      else if (targetRole === 'owner') navigate('/owner/dashboard');
      else if (targetRole === 'farmer') navigate('/farmer/dashboard');
    };

    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-black text-slate-900">
            {language === 'hi' ? 'अनधिकृत पहुंच / Access Restricted' : 'Access Restricted'}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {language === 'hi'
              ? `यह पृष्ठ केवल ${allowedRoles.join(', ')} के लिए उपलब्ध है। आपकी वर्तमान सक्रिय भूमिका: ${role.toUpperCase()}`
              : `This portal requires ${allowedRoles.join(' or ')} privileges. Your active role is ${role.toUpperCase()}.`}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleSwitch}
              className="flex-1 py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{language === 'hi' ? `स्विच करें (${targetRole})` : `Switch to ${targetRole}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <Link
              to="/"
              className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'होम पर जाएं' : 'Back Home'}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
