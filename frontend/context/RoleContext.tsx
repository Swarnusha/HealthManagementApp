// context/RoleContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type RoleContextType = {
  role: string | null;
  setRole: (role: string) => void;
  userName: string | null;
  setUserName: (name: string) => void;
  loading: boolean;
};

const RoleContext = createContext<RoleContextType>({
  role: null,
  setRole: () => {},
  userName: null,
  setUserName: () => {},
  loading: true,
});

export const RoleProvider = ({ children }: { children: ReactNode }) => {
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user data from AsyncStorage
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedData = await AsyncStorage.getItem("user");
        if (storedData) {
          const user = JSON.parse(storedData);
          if (user.role) setRole(user.role);
          if (user.name) setUserName(user.name);
        }
      } catch (err) {
        console.error("Failed to load user from storage", err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  // Save role or username to AsyncStorage when updated
  useEffect(() => {
    const saveUser = async () => {
      try {
        const userData = { role, name: userName };
        await AsyncStorage.setItem("user", JSON.stringify(userData));
      } catch (err) {
        console.error("Failed to save user to storage", err);
      }
    };
    if (role || userName) saveUser();
  }, [role, userName]);

  return (
    <RoleContext.Provider value={{ role, setRole, userName, setUserName, loading }}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => useContext(RoleContext);
