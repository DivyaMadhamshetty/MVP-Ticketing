import React, { createContext, useContext, useEffect, useState } from 'react';

const UserContext = createContext(null);

export function UserProvider({ children }){
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    // fetch current user from backend
    fetch((process.env.REACT_APP_API || 'http://localhost:4000') + '/auth/user', { credentials: 'include' })
      .then(r => r.json())
      .then(data => { setUser(data.user); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(){
  return useContext(UserContext);
}