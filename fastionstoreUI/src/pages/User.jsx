import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Mail, Shield, User as UserIcon, LogOut, Settings, Package, Info } from 'lucide-react';
import { getStoredUser, getUserRole, isLoggedIn, clearAuth } from '../utils/auth';
import { subscribeTabEvents } from '../utils/tabSync';
import { BackButton } from '../components/ui';

/**
 * User Profile Page
 * - Displays authenticated user details (name, email, role)
 * - Provides admin navigation shortcut for administrative accounts
 * - Clears session storage upon logout
 */
const readSession = () => ({
    loggedIn: isLoggedIn(),
    user: getStoredUser(),
    role: getUserRole() || 'user',
});

const User = () => {
    const [session, setSession] = useState(readSession);

    useEffect(() => {
        const sync = () => setSession(readSession());
        window.addEventListener('authChange', sync);
        const unsubscribe = subscribeTabEvents(
            {
                AUTH_LOGIN: sync,
                AUTH_LOGOUT: sync,
                STORAGE: sync,
            },
            { storageKeys: ['token', 'role', 'user'], onFocus: sync },
        );
        return () => {
            window.removeEventListener('authChange', sync);
            unsubscribe();
        };
    }, []);

    // Redirect unauthenticated visitors to login
    if (!session.loggedIn) {
        return <Navigate to="/login" replace />;
    }

    const user = session.user;
    const role = session.role;
    const isAdmin = role.toLowerCase() === 'admin';

    // Display name: prefer name, fallback to email prefix
    const displayName = user?.name || user?.email?.split('@')[0] || 'User';
    const email = user?.email || '—';

    // Avatar initials (first letter of name)
    const initials = displayName.charAt(0).toUpperCase();

    // Logout handler
    const handleLogout = () => {
        clearAuth();
        window.location.href = '/';
    };

    const rows = [
        [UserIcon, 'Full name', displayName],
        [Mail, 'Email address', email],
        [Shield, 'Account role', role],
    ];

    return (
        <div className="mx-auto w-full max-w-5xl px-5 pb-16 pt-8 font-outfit sm:px-6 md:pt-14 lg:px-8">
            <div className="stagger-in mb-10">
                <BackButton />
                <h1 className="mt-6">
                    <span className="block text-[11px] uppercase tracking-[0.2em] text-muted">My account</span>
                    <span className="mt-2 block text-3xl font-light tracking-tight md:text-5xl">Hey, {displayName.split(' ')[0]}</span>
                    <span className="block text-6xl font-bold uppercase leading-[0.9] tracking-[-0.035em] md:text-8xl">Profile</span>
                </h1>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
                <div className="flex animate-rise flex-col items-center gap-5 rounded-[28px] bg-white p-8 text-center">
                    <span className="grid size-24 rotate-[-4deg] place-items-center rounded-[22px] bg-marigold text-4xl font-semibold text-white shadow-[0_18px_36px_-18px_rgba(0,0,0,0.4)]">
                        {initials}
                    </span>
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">{displayName}</h2>
                        <p className="mt-1 break-all text-sm text-muted">{email}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${isAdmin ? 'bg-ink text-white' : 'bg-canvas'}`}>
                        <Shield size={13} /> {isAdmin ? 'Administrator' : 'Customer'}
                    </span>
                    {isAdmin && (
                        <Link
                            to="/admin/products"
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-canvas px-4 py-3 text-sm font-medium transition hover:bg-ink hover:text-white"
                        >
                            <Settings size={16} /> Admin panel
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand/10 px-4 py-3 text-sm font-medium text-brand transition hover:bg-brand hover:text-white"
                    >
                        <LogOut size={16} /> Log out
                    </button>
                </div>

                <div className="animate-rise rounded-[28px] bg-white p-6 [animation-delay:80ms] sm:p-8">
                    <h2 className="text-lg font-semibold">Account details</h2>
                    <dl className="mt-6 divide-y divide-line">
                        {rows.map(([Icon, label, value]) => (
                            <div key={label} className="flex items-center gap-4 py-4">
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas">
                                    <Icon size={18} className="text-muted" />
                                </span>
                                <div className="min-w-0">
                                    <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</dt>
                                    <dd className="mt-0.5 break-all font-medium capitalize">{value}</dd>
                                </div>
                            </div>
                        ))}
                        <div className="flex items-center gap-4 py-4">
                            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas">
                                <Package size={18} className="text-muted" />
                            </span>
                            <div>
                                <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">My orders</dt>
                                <dd className="mt-0.5 text-sm text-muted">Coming soon</dd>
                            </div>
                        </div>
                    </dl>
                    <div className="mt-6 grid gap-2 sm:grid-cols-2">
                        <Link to="/wishlist" className="rounded-full bg-canvas px-4 py-3 text-center text-sm font-medium transition hover:bg-ink hover:text-white">
                            View wishlist
                        </Link>
                        <Link to="/cart" className="rounded-full bg-ink px-4 py-3 text-center text-sm font-medium text-white transition-transform hover:scale-[1.02]">
                            Go to bag
                        </Link>
                    </div>
                    <p className="mt-6 flex items-center gap-1.5 text-xs text-muted">
                        <Info size={13} className="shrink-0" />
                        Email updated after login? Log out and back in to see fresh data.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default User;
