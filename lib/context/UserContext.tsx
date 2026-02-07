"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { USER_STATE as INITIAL_STATE } from "@/lib/data/japan";
import { AgentType } from "@/lib/agents";

export interface Task {
  id: string;
  title: string;
  description: string;
  agent: AgentType;
  priority: "urgent" | "this_week" | "upcoming";
  status: "pending" | "completed";
  created_at: string;
}

export interface SavedResource {
  id: string;
  type: "housing" | "event" | "guide" | "community" | "other";
  title: string;
  url?: string;
  summary?: string;
  key_data?: Record<string, any>;
  added_at: string;
}

export interface GeneralMemory {
  id: string;
  content: string;
  category: "visa" | "preference" | "admin" | "other";
  added_at: string;
}

export interface UserProfile {
  id: string;
  name: string;
  profession: string;
  destination: string;
  interests: string[];
  budget: {
    currency: string;
    maxRent: number;
    monthlyLiving: number;
  };
  saved_resources: SavedResource[];
  general_memories: GeneralMemory[];
  tasks: Task[];
  isInitialized: boolean;
}

interface UserContextType {
  user: UserProfile;
  isLoading: boolean;
  updateUser: (updates: Partial<UserProfile>) => void;
  updateBudget: (maxRent: number, monthlyLiving: number) => void;
  addSavedResource: (resource: Omit<SavedResource, "id" | "added_at">) => void;
  addGeneralMemory: (content: string, category: GeneralMemory["category"]) => void;
  addTask: (task: Omit<Task, "id" | "created_at">) => void;
  updateTaskStatus: (taskId: string, status: Task["status"]) => void;
  deleteTask: (taskId: string) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserProfile>({
    ...INITIAL_STATE,
    id: `user_${Math.random().toString(36).substr(2, 9)}`, // Generate temporary ID
    profession: "Digital Nomad", // Default
    interests: [],
    saved_resources: [],
    general_memories: [],
    tasks: [],
    isInitialized: false, // Force initialization flow
  });

  // Load from local storage on mount (optional persistence)
  useEffect(() => {
    const saved = localStorage.getItem("nomados_user_profile");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure ID exists for migrated users
        if (!parsed.id) parsed.id = `user_${Math.random().toString(36).substr(2, 9)}`;
        // Ensure new arrays exist for migrated users
        if (!parsed.saved_resources) parsed.saved_resources = [];
        if (!parsed.general_memories) parsed.general_memories = [];
        if (!parsed.tasks) parsed.tasks = [];
        setUser(parsed);
      } catch (e) {
        console.error("Failed to parse user profile", e);
      }
    }
    setIsLoading(false);
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("nomados_user_profile", JSON.stringify(user));
    }
  }, [user, isLoading]);

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const updateBudget = (maxRent: number, monthlyLiving: number) => {
    setUser((prev) => ({
      ...prev,
      budget: { ...prev.budget, maxRent, monthlyLiving },
    }));
  };

  const addSavedResource = (resource: Omit<SavedResource, "id" | "added_at">) => {
    const newResource: SavedResource = {
      ...resource,
      id: `res_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      added_at: new Date().toISOString(),
    };
    setUser((prev) => ({
      ...prev,
      saved_resources: [newResource, ...prev.saved_resources],
    }));
  };

  const addGeneralMemory = (content: string, category: GeneralMemory["category"]) => {
    const newMemory: GeneralMemory = {
      id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      content,
      category,
      added_at: new Date().toISOString(),
    };
    setUser((prev) => ({
      ...prev,
      general_memories: [newMemory, ...prev.general_memories],
    }));
  };

  const addTask = (task: Omit<Task, "id" | "created_at">) => {
    const newTask: Task = {
      ...task,
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      created_at: new Date().toISOString(),
    };
    setUser((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const updateTaskStatus = (taskId: string, status: Task["status"]) => {
    setUser((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status } : t
      ),
    }));
  };

  const deleteTask = (taskId: string) => {
    setUser((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  return (
    <UserContext.Provider value={{ user, isLoading, updateUser, updateBudget, addSavedResource, addGeneralMemory, addTask, updateTaskStatus, deleteTask }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
