import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { UserRole } from '@/types/database';
import { ShieldAlert, ShieldCheck, ArrowLeft, ArrowRight } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, role } = useAuth();
  const { language } = useLanguage();

  // Real admin authorization strictly checks authentic platform administrator identity
  const isRealAdmin = user && user.role === 'admin' && user.id === 'user-admin-1' && user.email === 'admin@agritrac.in';
  const isAuthorized = user && allowedRoles.includes(role) && (
    !allowedRoles.includes('admin') || isRealAdmin
  );

  if (!isAuthorized) {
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

          {/* Clearly labeled Demo Admin Option for Faculty Project Review */}
          {allowedRoles.includes('admin') && (
            <div className="p-4 bg-amber-50/90 border border-amber-200 rounded-2xl text-left space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>{language === 'hi' ? 'फैकल्टी व प्रोजेक्ट मूल्यांकन (Demo Access)' : 'Faculty & Project Demonstration'}</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-snug">
                {language === 'hi'
                  ? 'अकादमिक मूल्यांकन के लिए स्पष्ट रूप से चिह्नित डेमो एडमिन डैशबोर्ड देखें जिसमें सभी फ्लीट रिकॉर्ड, बुकिंग एवं विश्लेषण सुरक्षित सैंडबॉक्स में उपलब्ध हैं।'
                  : 'Evaluating this academic project? Launch the clearly labeled Demo Admin Dashboard with sample fleet records, bookings, and platform KPIs.'}
              </p>
              <Link
                to="/admin/demo"
                className="w-full py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-200" />
                <span>{language === 'hi' ? 'डेमो एडमिन एक्सेस खोलें' : 'Open Demo Admin Access'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <Link
              to="/"
              className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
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
