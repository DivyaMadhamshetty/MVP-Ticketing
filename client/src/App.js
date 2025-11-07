
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import TicketList from './components/TicketList';
import TicketForm from './components/TicketForm';
import TicketDetails from './components/TicketDetails';
import ThemeToggle from './components/ThemeToggle.jsx';
import { UserProvider, useUser } from './context/UserContext.jsx';
import io from 'socket.io-client';

const API = process.env.REACT_APP_API || 'http://localhost:4000/api';
const SOCKET = process.env.REACT_APP_SOCKET || 'http://localhost:4000';

export const socket = io(SOCKET, { autoConnect: false });

function AppInner(){
  const { user } = useUser();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6 text-gray-900 dark:text-gray-100">
      <header className="max-w-6xl mx-auto mb-6 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">Ticketing</Link>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {/* Auth buttons */}
          <AuthButtons />
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          <Routes>
            <Route path="/" element={<TicketList api={API} user={user} />} />
            <Route path="/tickets/:id" element={<TicketDetails api={API} user={user} />} />
          </Routes>
        </section>

        {/* Right sidebar: TicketForm always visible on desktop */}
        <aside className="lg:col-span-1">
          <TicketForm api={API} user={user} />
        </aside>
      </main>
    </div>
  );
}

// AuthButtons component uses window-level fetch to call backend routes
function AuthButtons(){
  const { user, loading } = useUser();

  function logout(){
    fetch((process.env.REACT_APP_API || 'http://localhost:4000') + '/auth/logout', { method: 'GET', credentials: 'include' })
      .then(()=> window.location.reload()).catch(()=> window.location.reload());
  }

  if(loading) return <div className="text-sm">Loading...</div>;

  if(!user){
    return (
      <div className="flex items-center gap-2">
        <a href={(process.env.REACT_APP_API || 'http://localhost:4000') + '/auth/google'} className="px-3 py-1 bg-blue-600 text-white rounded">Sign in with Google</a>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <div className="text-sm">Hi, {user.name}</div>
      <button onClick={logout} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded">Logout</button>
    </div>
  );
}

// Simple placeholder to allow injecting AuthButtons into header string replacement
function AuthButtonsPlaceholder(){ return null; }

export default function App(){
  return (
    <BrowserRouter>
      <UserProvider>
        {/* Replace placeholder with actual AuthButtons via DOM after mount */}
        <AppInner />
      </UserProvider>
    </BrowserRouter>
  );
}
