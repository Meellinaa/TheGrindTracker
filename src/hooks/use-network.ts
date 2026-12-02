import { useCallback, useEffect, useState } from "react";
import { STARTER_CONTACTS, type NetworkContact } from "@/data/network";

const STORAGE_KEY = "job-hunt-network-v1";

export function useNetwork() {
  const [contacts, setContacts] = useState<NetworkContact[]>(STARTER_CONTACTS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved: unknown = JSON.parse(raw);
        if (Array.isArray(saved)) setContacts(saved as NetworkContact[]);
      }
    } catch {
      // Keep the readable starter list if stored JSON is malformed.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    } catch {
      alert("Your browser could not save this networking update. Please try again. 💗");
    }
  }, [contacts, hydrated]);

  const addContact = useCallback((contact: Omit<NetworkContact, "id">) => {
    const id = `person-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setContacts((current) => [...current, { ...contact, id }]);
    return id;
  }, []);

  const updateContact = useCallback((id: string, patch: Partial<NetworkContact>) => {
    setContacts((current) =>
      current.map((contact) => (contact.id === id ? { ...contact, ...patch, id } : contact)),
    );
  }, []);

  const removeContact = useCallback((id: string) => {
    setContacts((current) => current.filter((contact) => contact.id !== id));
  }, []);

  return { contacts, hydrated, addContact, updateContact, removeContact };
}
