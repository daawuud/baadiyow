import React, { type ReactNode, useEffect, useState } from 'react';
import axios from 'axios';
import { Navigate } from 'react-router-dom';
import { clearFamilySession } from '../utils/auth';

interface PrivateFamilyRouteProps {
  children: ReactNode;
}

const PrivateFamilyRoute: React.FC<PrivateFamilyRouteProps> = ({ children }) => {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const verifyAccess = async () => {
      const familyToken = localStorage.getItem('family_token');
      const adminToken = localStorage.getItem('admin_token');

      if (!familyToken && !adminToken) {
        setAllowed(false);
        setChecking(false);
        return;
      }

      try {
        if (familyToken) {
          await axios.post('/api/family-auth/verify', null, {
            headers: { Authorization: `Bearer ${familyToken}` }
          });
        } else {
          await axios.post('/api/auth/verify', null, {
            headers: { Authorization: `Bearer ${adminToken}` }
          });
        }
        setAllowed(true);
      } catch (error) {
        if (familyToken) {
          clearFamilySession();
        } else {
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_user');
        }
        setAllowed(false);
      } finally {
        setChecking(false);
      }
    };

    verifyAccess();
  }, []);

  if (checking) {
    return (
      <main className="bg-[#f6f1e8] px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-lg bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-slate-700">Checking family access...</p>
        </div>
      </main>
    );
  }

  if (!allowed) {
    return <Navigate to="/family-login" replace />;
  }

  return <>{children}</>;
};

export default PrivateFamilyRoute;
