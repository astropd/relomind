"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Bot, User, Sparkles, Save, CheckCircle2, Wallet, ArrowRight, Link as LinkIcon, ExternalLink, Loader2, ListTodo } from "lucide-react";
import { AGENTS, AgentType, AGENT_RELATIONSHIPS } from "@/lib/agents";
import { cn } from "@/lib/utils";
import { JAPAN_KNOWLEDGE_BASE } from "@/lib/data/japan";
import { useUser } from "@/lib/context/UserContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  agent?: AgentType; // Which agent is speaking
  timestamp: Date;
  sources?: string[]; // IDs of knowledge items used
  isBasedOnMemory?: boolean; // If false, offer to save
  isSaved?: boolean; // UI state for save confirmation
  toolCall?: {
    type: "update_budget" | "update_interests" | "analyze_link" | "update_memory" | "create_task";
    status: "pending" | "completed" | "failed";
    data?: any;
  };
}

export default function ChatInterface() {
  const { user, updateBudget, updateUser, addSavedResource, addGeneralMemory, addTask } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Budget Form State
  const [budgetForm, setBudgetForm] = useState({
    maxRent: user.budget.maxRent,
    monthlyLiving: user.budget.monthlyLiving
  });
  
  // Interest Form State
  const [pendingInterests, setPendingInterests] = useState<string[]>([]);
  
  // Memory Form State
  const [pendingMemory, setPendingMemory] = useState<string>("");

  // Task Form State
  const [pendingTask, setPendingTask] = useState<{
    title: string;
    description: string;
    priority: "urgent" | "this_week" | "upcoming";
  }>({ title: "", description: "", priority: "upcoming" });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat history from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem("nomados_chat_history");
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        // Convert timestamp strings back to Date objects
        const hydrated = parsed.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
        }));
        setMessages(hydrated);
      } catch (e) {
        console.error("Failed to parse chat history", e);
        // Fallback to initial greeting
        setMessages([{
            id: "1",
            role: "assistant",
            content: `Konnichiwa, ${user.name}. I see you're targeting ${user.destination}. Your Digital Nomad Visa is approved, but we still need to lock down housing. What's the priority?`,
            agent: "orchestrator",
            timestamp: new Date(),
            isBasedOnMemory: true
        }]);
      }
    } else {
        // Initial greeting if no history
        setMessages([{
            id: "1",
            role: "assistant",
            content: `Konnichiwa, ${user.name}. I see you're targeting ${user.destination}. Your Digital Nomad Visa is approved, but we still need to lock down housing. What's the priority?`,
            agent: "orchestrator",
            timestamp: new Date(),
            isBasedOnMemory: true
        }]);
    }
    setIsHistoryLoaded(true);
  }, []);

  // Save chat history to local storage
  useEffect(() => {
    if (isHistoryLoaded && messages.length > 0) {
        localStorage.setItem("nomados_chat_history", JSON.stringify(messages));
    }
  }, [messages, isHistoryLoaded]);

  // Sync local form with user state when it changes
  useEffect(() => {
      setBudgetForm({
          maxRent: user.budget.maxRent,
          monthlyLiving: user.budget.monthlyLiving
      });
  }, [user.budget]);

  // Update greeting when user initializes (only if it's the only message)
  useEffect(() => {
    if (messages.length === 1 && messages[0].id === "1" && user.isInitialized && isHistoryLoaded) {
        setMessages([{
            ...messages[0],
            content: `Konnichiwa, ${user.name}. I see you're targeting ${user.destination}. Your Digital Nomad Visa is approved, but we still need to lock down housing. What's the priority?`
        }]);
    }
  }, [user.name, user.isInitialized, isHistoryLoaded]);

  const saveToMemory = async (msgId: string, agentId: AgentType) => {
    try {
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isSaved: true } : m));
        
        // Find the message and its context
        const msgIndex = messages.findIndex(m => m.id === msgId);
        if (msgIndex === -1) return;

        // Get context: e.g. previous user message + this assistant message
        // MemU requires min 3 messages. We send the recent history ending with this message.
        const conversationSlice = messages.slice(Math.max(0, msgIndex - 4), msgIndex + 1);
        
        const formattedConversation = conversationSlice.map(m => ({
            role: m.role,
            content: m.content
        }));

        await fetch("/api/memu/memorize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: user.id,
                agent_id: agentId,
                conversation: formattedConversation
            })
        });
    } catch (e) {
        console.error("Save failed", e);
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isSaved: undefined } : m));
    }
  };

  const saveProfileUpdateToMemU = async (content: string, agentId: AgentType) => {
    try {
        await fetch("/api/memu/memorize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: user.id,
                agent_id: agentId,
                conversation: [{ role: "user", content }]
            })
        });
    } catch (e) {
        console.error("Failed to sync profile update to MemU", e);
    }
  };

  const handleBudgetUpdate = (msgId: string) => {
    updateBudget(Number(budgetForm.maxRent), Number(budgetForm.monthlyLiving));
    saveProfileUpdateToMemU(`Updated budget parameters. Max Rent: ¥${budgetForm.maxRent}, Monthly Living: ¥${budgetForm.monthlyLiving}`, "finance");
    
    setMessages(prev => prev.map(m => 
        m.id === msgId 
        ? { ...m, toolCall: { ...m.toolCall!, status: "completed", data: { maxRent: Number(budgetForm.maxRent), monthlyLiving: Number(budgetForm.monthlyLiving) } } } 
        : m
    ));
    
    // Add confirmation message
    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: "assistant",
            content: `Financial parameters updated. Max Rent: ¥${Number(budgetForm.maxRent).toLocaleString()} | Monthly Living: ¥${Number(budgetForm.monthlyLiving).toLocaleString()}. I will adjust future housing recommendations accordingly.`,
            agent: "finance",
            timestamp: new Date(),
            isBasedOnMemory: true
        }]);
    }, 500);
  };

  const handleInterestUpdate = (msgId: string) => {
    if (pendingInterests.length === 0) return;
    
    const updatedUser = { ...user, interests: [...user.interests, ...pendingInterests] };
    updateUser(updatedUser);
    saveProfileUpdateToMemU(`Added new interests: ${pendingInterests.join(", ")}`, "orchestrator");

    setMessages(prev => prev.map(m => 
        m.id === msgId 
        ? { ...m, toolCall: { ...m.toolCall!, status: "completed", data: { interests: pendingInterests } } } 
        : m
    ));

    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: "assistant",
            content: `I've updated your profile with new interests: ${pendingInterests.join(", ")}.`,
            agent: "orchestrator",
            timestamp: new Date(),
            isBasedOnMemory: true
        }]);
        setPendingInterests([]);
    }, 500);
  };

  const handleMemoryUpdate = (msgId: string) => {
    if (!pendingMemory) return;
    
    // Determine category based on content keywords
    let category: "visa" | "preference" | "admin" | "other" = "other";
    const lower = pendingMemory.toLowerCase();
    if (lower.includes("visa") || lower.includes("passport")) category = "visa";
    else if (lower.includes("like") || lower.includes("prefer") || lower.includes("love") || lower.includes("hate")) category = "preference";
    else if (lower.includes("flight") || lower.includes("date") || lower.includes("schedule")) category = "admin";

    // Save to User Context
    addGeneralMemory(pendingMemory, category);

    // Save to MemU
    saveProfileUpdateToMemU(pendingMemory, "orchestrator");

    setMessages(prev => prev.map(m => 
        m.id === msgId 
        ? { ...m, toolCall: { ...m.toolCall!, status: "completed", data: { memory: pendingMemory } } } 
        : m
    ));

    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: "assistant",
            content: `I've logged that information to the Neural Bank under ${category}.`,
            agent: "orchestrator",
            timestamp: new Date(),
            isBasedOnMemory: true
        }]);
        setPendingMemory("");
    }, 500);
  };

  const handleLinkAnalysis = async (msgId: string, url: string) => {
      // 1. Call Analysis API
      try {
          const res = await fetch("/api/scrape", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ url, user_id: user.id })
          });
          
          if (!res.ok) throw new Error("Failed to analyze link");
          
          const analysis = await res.json();
          
          setMessages(prev => prev.map(m => 
            m.id === msgId 
            ? { ...m, toolCall: { ...m.toolCall!, status: "completed", data: { ...analysis, url } } } 
            : m
          ));

      } catch (e) {
          console.error(e);
          setMessages(prev => prev.map(m => 
            m.id === msgId 
            ? { ...m, toolCall: { ...m.toolCall!, status: "failed" } } 
            : m
          ));
      }
  };

  const saveAnalyzedLink = async (analysis: any) => {
    // Save to User Context
    addSavedResource({
        type: analysis.category || "other",
        title: analysis.title,
        url: analysis.url,
        summary: analysis.summary,
        key_data: analysis.key_data
    });

    // Save to MemU as a resource
    await saveProfileUpdateToMemU(
        `Saved Resource: [${analysis.title}](${analysis.url}). Summary: ${analysis.summary}. Category: ${analysis.category}.`, 
        "orchestrator"
    );
    
    // Also trigger a UI confirmation
    setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: `I've saved "${analysis.title}" to the Neural Bank under ${analysis.category}. I'll use this context for future housing and event recommendations.`,
        agent: "orchestrator",
        timestamp: new Date(),
        isBasedOnMemory: true
    }]);
  };

  const handleTaskCreate = (msgId: string) => {
    if (!pendingTask.title.trim()) return;

    // Determine agent from task content keywords
    const lower = pendingTask.title.toLowerCase();
    let agent: AgentType = "orchestrator";
    if (lower.includes("visa") || lower.includes("document") || lower.includes("passport")) agent = "visa";
    else if (lower.includes("house") || lower.includes("rent") || lower.includes("apartment")) agent = "housing";
    else if (lower.includes("bank") || lower.includes("money") || lower.includes("account")) agent = "finance";
    else if (lower.includes("meetup") || lower.includes("community") || lower.includes("event")) agent = "community";
    else if (lower.includes("wifi") || lower.includes("coworking") || lower.includes("sim")) agent = "connectivity";
    else if (lower.includes("flight") || lower.includes("insurance") || lower.includes("health")) agent = "lifestyle";

    addTask({
      title: pendingTask.title,
      description: pendingTask.description,
      agent,
      priority: pendingTask.priority,
      status: "pending",
    });

    setMessages(prev => prev.map(m =>
      m.id === msgId
        ? { ...m, toolCall: { ...m.toolCall!, status: "completed" as const, data: { title: pendingTask.title } } }
        : m
    ));

    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: `Task created: "${pendingTask.title}" — assigned to ${AGENTS[agent].name}. You can view it on the Task Board.`,
        agent: "orchestrator",
        timestamp: new Date(),
        isBasedOnMemory: true
      }]);
      setPendingTask({ title: "", description: "", priority: "upcoming" });
    }, 500);
  };

  const findRelevantKnowledge = (query: string, category?: AgentType) => {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/).filter(w => w.length > 3);

    return JAPAN_KNOWLEDGE_BASE.filter(item => {
      const matchesCategory = category ? item.category === category : true;
      const matchesText = queryWords.some(word => 
        item.title.toLowerCase().includes(word) || 
        item.content.toLowerCase().includes(word) ||
        item.tags.some(tag => tag.toLowerCase().includes(word))
      );
      const matchesReverse = item.tags.some(tag => queryLower.includes(tag.toLowerCase())) ||
                             item.title.toLowerCase().split(/\s+/).some(word => word.length > 3 && queryLower.includes(word));

      return matchesCategory && (matchesText || matchesReverse);
    });
  };

  const fetchMemU = async (query: string, category?: AgentType) => {
    try {
      const response = await fetch("/api/memu/retrieve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            query, 
            agent_id: category || "orchestrator",
            user_id: user.id 
        }),
      });

      if (!response.ok) return null;

      const data = await response.json();
      if (data.items && data.items.length > 0) {
        return data.items.map((item: any, idx: number) => ({
          id: `memu-${idx}`,
          category: category || "orchestrator",
          title: "MemU Memory",
          content: item.content,
          tags: ["memu"],
          status: "info"
        }));
      }
      return null;
    } catch (error) {
      console.error("MemU Fetch Error:", error);
      return null;
    }
  };

  const fetchCrossAgentMemU = async (query: string, primaryAgent: AgentType) => {
    const relatedAgents = AGENT_RELATIONSHIPS[primaryAgent] || [];

    // Parallel fetch: primary agent + related agents
    const allAgents = [primaryAgent, ...relatedAgents.slice(0, 2)]; // Limit to 3 total
    const results = await Promise.allSettled(
      allAgents.map((agentId) => fetchMemU(query, agentId))
    );

    const allItems: any[] = [];
    results.forEach((result, idx) => {
      if (result.status === "fulfilled" && result.value) {
        const sourceAgent = allAgents[idx];
        result.value.forEach((item: any) => {
          allItems.push({
            ...item,
            title: idx > 0 ? `${item.title} (via ${AGENTS[sourceAgent].name})` : item.title,
            sourceAgent,
          });
        });
      }
    });

    return allItems.length > 0 ? allItems : null;
  };

  const findPersonalContext = (query: string) => {
    const lower = query.toLowerCase();
    
    // Construct Saved Resources Text
    let savedResourcesText = "";
    if (user.saved_resources && user.saved_resources.length > 0) {
        savedResourcesText = "\n\nSaved Resources:\n" + user.saved_resources.map(res => `- [${res.type.toUpperCase()}] ${res.title}: ${res.summary || res.url}`).join("\n");
    }

    // Construct General Memories Text
    let generalMemoriesText = "";
    if (user.general_memories && user.general_memories.length > 0) {
        generalMemoriesText = "\n\nGeneral Knowledge:\n" + user.general_memories.map(mem => `- [${mem.category.toUpperCase()}] ${mem.content}`).join("\n");
    }
    
    // Broad check for personal profile/info requests
    if (
        lower.includes("about me") || 
        lower.includes("my info") || 
        lower.includes("my profile") || 
        lower.includes("what do you know") ||
        (lower.includes("information") && (lower.includes("me") || lower.includes("have")))
    ) {
         return {
            id: "personal-profile",
            category: "orchestrator" as AgentType,
            title: "Your Personal Profile",
            content: `
                Name: ${user.name}
                Profession: ${user.profession}
                Destination: ${user.destination}
                Interests: ${user.interests.join(", ")}
                Budget: Max Rent ¥${user.budget.maxRent.toLocaleString()}, Monthly Living ¥${user.budget.monthlyLiving.toLocaleString()}
                Visa Status: Digital Nomad Visa (Approved)
                Current Focus: Housing Search & Initial Setup
                ${savedResourcesText}
                ${generalMemoriesText}
            `.trim(),
            tags: ["personal", "profile", "identity"],
            status: "info" as const
        };
    }

    if (lower.includes("my budget") || (lower.includes("budget") && lower.includes("i "))) {
        return {
            id: "personal-budget",
            category: "finance" as AgentType,
            title: "Your Personal Budget",
            content: `You have set a max rent of ¥${user.budget.maxRent.toLocaleString()} and a monthly living budget of ¥${user.budget.monthlyLiving.toLocaleString()}.`,
            tags: ["personal", "budget"],
            status: "info" as const
        };
    }
    if (lower.includes("my visa") || lower.includes("visa status")) {
        return {
            id: "personal-visa",
            category: "visa" as AgentType,
            title: "Your Visa Status",
            content: `Current Status: Approved (Digital Nomad Visa).${generalMemoriesText}`, 
            tags: ["personal", "visa"],
            status: "success" as const
        };
    }
    
    // Always return full context for deep queries if relevant keywords are found
    if (savedResourcesText || generalMemoriesText) {
        if (lower.includes("saved") || lower.includes("resource") || lower.includes("link") || lower.includes("remember") || lower.includes("note")) {
             return {
                id: "personal-knowledge",
                category: "orchestrator" as AgentType,
                title: "Saved Knowledge Base",
                content: `${savedResourcesText}\n${generalMemoriesText}`.trim(),
                tags: ["personal", "knowledge"],
                status: "info" as const
            };
        }
    }

    return null;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Check for Budget Update Intent
    if (/(?:update|change|set).*(?:budget|rent)/i.test(userMsg.content)) {
        const extractedAmount = userMsg.content.match(/(\d{3,})/)?.[1];
        if (extractedAmount) {
             setBudgetForm(prev => ({ ...prev, maxRent: Number(extractedAmount) }));
        }

        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "Accessing financial module. You can update your budget parameters below:",
                agent: "finance",
                timestamp: new Date(),
                isBasedOnMemory: true,
                toolCall: {
                    type: "update_budget",
                    status: "pending"
                }
            }]);
            setIsTyping(false);
        }, 600);
        return;
    }

    // Check for Interest Update Intent
    const interestMatch = userMsg.content.match(/(?:interested in|interests? (?:is|are)|like|love|into)\s+([a-zA-Z0-9,\s]+)|(?:add)\s+([a-zA-Z0-9,\s]+)\s+to my interests/i);
    if (interestMatch && !userMsg.content.toLowerCase().includes("would like to")) {
        const rawInterests = interestMatch[1] || interestMatch[2];
        // Split by comma or 'and', trim, filter empty
        const interests = rawInterests
            .split(/,| and /)
            .map(i => i.trim().replace(/^\W+|\W+$/g, '')) // Remove leading/trailing non-word chars
            .filter(i => i.length > 2); // Filter short noise

        if (interests.length > 0) {
             setPendingInterests(interests);
             setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    role: "assistant",
                    content: `I've detected new interests: ${interests.join(", ")}. Should I add these to your profile?`,
                    agent: "orchestrator",
                    timestamp: new Date(),
                    isBasedOnMemory: true,
                    toolCall: {
                        type: "update_interests",
                        status: "pending",
                        data: { interests }
                    }
                }]);
                setIsTyping(false);
            }, 600);
            return;
        }
    }

    // Check for General Memory/Info Update Intent
    const memoryMatch = userMsg.content.match(/(?:remember|note|log|record|(?:add|save)\s+(?:the\s+)?(?:info|information|detail|note)s?)\s+(?:that|about)?\s*(.+)/i);
    if (memoryMatch) {
        const memoryContent = memoryMatch[1].trim();
        if (memoryContent.length > 3) {
            setPendingMemory(memoryContent);
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    role: "assistant",
                    content: `I'll add this information to the Neural Bank for future reference.`,
                    agent: "orchestrator",
                    timestamp: new Date(),
                    isBasedOnMemory: true,
                    toolCall: {
                        type: "update_memory",
                        status: "pending",
                        data: { memory: memoryContent }
                    }
                }]);
                setIsTyping(false);
            }, 600);
            return;
        }
    }

    // Check for Task Creation Intent
    const taskMatch = userMsg.content.match(
      /(?:(?:add|create)\s+(?:a\s+)?task[:\s]+(.+)|(?:remind me to|i need to|i should|i must|i have to|todo:?)\s+(.+))/i
    );
    if (taskMatch) {
        const taskTitle = (taskMatch[1] || taskMatch[2]).trim();
        if (taskTitle.length > 3) {
            setPendingTask({ title: taskTitle, description: "", priority: "upcoming" });
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    role: "assistant",
                    content: `I'll create a task for you. Confirm the details below:`,
                    agent: "orchestrator",
                    timestamp: new Date(),
                    isBasedOnMemory: true,
                    toolCall: {
                        type: "create_task",
                        status: "pending",
                        data: { title: taskTitle }
                    }
                }]);
                setIsTyping(false);
            }, 600);
            return;
        }
    }

    // Check for Link/Resource Intent
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urlMatches = userMsg.content.match(urlRegex);

    if (urlMatches && urlMatches.length > 0) {
        // Clean the URL (remove trailing punctuation often caught by regex)
        const url = urlMatches[0].replace(/[.,;)]$/, "");
        
        const lowerContent = userMsg.content.toLowerCase();
        const keywords = ["analyze", "look at", "check", "save", "found this", "see this", "link", "url", "listing", "page", "site", "web"];
        
        // Trigger if keyword present OR message is short (mostly just the link)
        const hasKeyword = keywords.some(k => lowerContent.includes(k));
        const isShortMessage = userMsg.content.length < url.length + 100;

        if (hasKeyword || isShortMessage) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    role: "assistant",
                    content: "I'll analyze this resource to see if it's relevant for your relocation.",
                    agent: "orchestrator",
                    timestamp: new Date(),
                    isBasedOnMemory: true,
                    toolCall: {
                        type: "analyze_link",
                        status: "pending",
                        data: { url }
                    }
                }]);
                setIsTyping(false);
            }, 600);
            return;
        }
    }

    // Simulate Agent Routing & Retrieval Logic
    setTimeout(async () => {
      let selectedAgent: AgentType = "orchestrator";
      let responseContent = "";
      let knowledgeItems: typeof JAPAN_KNOWLEDGE_BASE = [];
      let isBasedOnMemory = false;
      
      const lowerInput = userMsg.content.toLowerCase();

      // Simple keyword routing
      if (lowerInput.includes("visa") || lowerInput.includes("resident") || lowerInput.includes("card") || lowerInput.includes("legal")) {
        selectedAgent = "visa";
      } else if (lowerInput.includes("house") || lowerInput.includes("rent") || lowerInput.includes("apartment") || lowerInput.includes("key money")) {
        selectedAgent = "housing";
      } else if (lowerInput.includes("money") || lowerInput.includes("bank") || lowerInput.includes("cash") || lowerInput.includes("yen") || lowerInput.includes("budget")) {
        selectedAgent = "finance";
      } else if (lowerInput.includes("train") || lowerInput.includes("trash") || lowerInput.includes("garbage") || lowerInput.includes("etiquette")) {
        selectedAgent = "community";
      }

      // 0. Check Personal Context (Priority High)
      const personalItem = findPersonalContext(userMsg.content);
      if (personalItem) {
        knowledgeItems = [personalItem];
      } else {
        // 1. Try Real MemU API First
        const memuItems = await fetchCrossAgentMemU(userMsg.content, selectedAgent);
        
        if (memuItems && memuItems.length > 0) {
            knowledgeItems = memuItems;
        } else {
            // 2. Fallback to Local Knowledge Base
            const scopedItems = findRelevantKnowledge(userMsg.content, selectedAgent === "orchestrator" ? undefined : selectedAgent);
            const globalItems = findRelevantKnowledge(userMsg.content);
          
            const hasTitleMatch = (items: typeof JAPAN_KNOWLEDGE_BASE) => 
              items.some(i => i.title.toLowerCase().includes(userMsg.content.toLowerCase()) || userMsg.content.toLowerCase().includes(i.title.toLowerCase()));

            if (scopedItems.length > 0 && hasTitleMatch(scopedItems)) {
              knowledgeItems = scopedItems;
            } else if (globalItems.length > 0 && hasTitleMatch(globalItems)) {
               knowledgeItems = globalItems;
               selectedAgent = globalItems[0].category; 
            } else {
               knowledgeItems = scopedItems.length > 0 ? scopedItems : globalItems;
               if (knowledgeItems.length > 0 && knowledgeItems !== scopedItems) {
                   selectedAgent = knowledgeItems[0].category;
               }
            }
        }
      }

    // Call Gemini API for Final Response
    try {
        const recentHistory = messages.slice(-4).map(m => ({ role: m.role, content: m.content }));
        
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                query: userMsg.content,
                context: knowledgeItems,
                history: recentHistory,
                userProfile: user, // Pass full user profile
                agent_role: AGENTS[selectedAgent].role
            })
        });

        if (response.ok) {
            const data = await response.json();
            responseContent = data.answer;
            isBasedOnMemory = data.isBasedOnMemory;
        } else {
            console.error("Gemini API Error", response.status);
            
            if (response.status === 429) {
                responseContent = "Neural Link Overloaded. High traffic detected. Please wait a moment before reconnecting.";
                isBasedOnMemory = false;
            } else {
                if (knowledgeItems.length > 0) {
                    const item = knowledgeItems[0];
                    responseContent = `Here is the intel on ${item.title}: ${item.content}`;
                    isBasedOnMemory = true;
                } else {
                    responseContent = "I couldn't access the neural link, but I've logged your request.";
                    isBasedOnMemory = false;
                }
            }
        }
    } catch (e) {
        console.error("Chat Error:", e);
        responseContent = "System Error: Neural link unstable.";
    }

      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: responseContent,
        agent: selectedAgent,
        timestamp: new Date(),
        sources: knowledgeItems.map(k => k.title),
        isBasedOnMemory: isBasedOnMemory
      };

      setMessages((prev) => [...prev, agentMsg]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-[600px] w-full glass-panel rounded-2xl overflow-hidden border border-white/10">
      {/* Header */}
      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-violet-400" />
            <span className="font-serif text-lg text-white">Neural Link</span>
        </div>
        <div className="text-xs text-neutral-500 uppercase tracking-widest">Online</div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => {
            const agent = msg.agent ? AGENTS[msg.agent] : AGENTS.orchestrator;
            const isUser = msg.role === "user";

            return (
                <div
                    key={msg.id}
                    className={cn(
                        "flex gap-4 max-w-[80%]",
                        isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                    )}
                >
                    {/* Avatar */}
                    <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                        isUser ? "bg-white text-black" : "bg-white/10 text-white"
                    )}
                    style={!isUser && msg.agent ? { backgroundColor: agent.color + '20', color: agent.color } : {}}
                    >
                        {isUser ? <User size={14} /> : <Bot size={14} />}
                    </div>

                    {/* Bubble */}
                    <div className="space-y-1">
                        {!isUser && (
                            <div className="text-[10px] uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                                <span style={{ color: agent.color }}>{agent.name}</span>
                                <span className="text-neutral-600">•</span>
                                <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        )}
                        <div className={cn(
                            "p-4 rounded-2xl text-sm leading-relaxed",
                            isUser 
                                ? "bg-white text-black rounded-tr-sm" 
                                : "bg-white/5 text-neutral-200 border border-white/5 rounded-tl-sm"
                        )}>
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    strong: ({node, ...props}) => <span className={isUser ? "font-bold" : "font-bold text-white"} {...props} />,
                                    ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                                    ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                                    li: ({node, ...props}) => <li className="mb-1" {...props} />,
                                    p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                                    h1: ({node, ...props}) => <h1 className="text-lg font-bold mb-2" {...props} />,
                                    h2: ({node, ...props}) => <h2 className="text-base font-bold mb-2" {...props} />,
                                    h3: ({node, ...props}) => <h3 className="text-sm font-bold mb-1" {...props} />,
                                    table: ({node, ...props}) => <div className="overflow-x-auto my-4 rounded-lg border border-white/10"><table className="w-full text-left border-collapse text-sm" {...props} /></div>,
                                    thead: ({node, ...props}) => <thead className="bg-white/10 text-neutral-200" {...props} />,
                                    tbody: ({node, ...props}) => <tbody className="text-neutral-300" {...props} />,
                                    tr: ({node, ...props}) => <tr className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors" {...props} />,
                                    th: ({node, ...props}) => <th className="p-3 font-medium border-r border-white/10 last:border-0" {...props} />,
                                    td: ({node, ...props}) => <td className="p-3 border-r border-white/10 last:border-0 align-top" {...props} />,
                                }}
                            >
                                {msg.content}
                            </ReactMarkdown>
                            {!isUser && msg.sources && msg.sources.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-white/10">
                                    <div className="text-[10px] uppercase text-neutral-500 mb-1">Sources</div>
                                    <div className="flex flex-wrap gap-2">
                                        {msg.sources.map((source, idx) => (
                                            <span key={idx} className="text-[10px] bg-white/5 px-2 py-1 rounded text-neutral-400 border border-white/5">
                                                {source}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                            {!isUser && !msg.isBasedOnMemory && msg.role === "assistant" && (
                                <div className="mt-2 flex justify-end">
                                    <button 
                                        onClick={() => saveToMemory(msg.id, msg.agent || "orchestrator")}
                                        disabled={msg.isSaved}
                                        className={cn(
                                            "text-[10px] flex items-center gap-1 px-2 py-1 rounded transition-colors",
                                            msg.isSaved 
                                                ? "text-green-400 bg-green-400/10 cursor-default" 
                                                : "text-violet-400 hover:bg-violet-400/10 hover:text-violet-300"
                                        )}
                                    >
                                        {msg.isSaved ? <CheckCircle2 size={12} /> : <Save size={12} />}
                                        {msg.isSaved ? "Saved to Neural Bank" : "Save to Neural Bank"}
                                    </button>
                                </div>
                            )}

                            {/* Tool Call Render: Budget Update */}
                            {msg.toolCall?.type === "update_budget" && (
                                <div className="mt-4 p-4 bg-black/20 rounded-xl border border-white/10 w-full">
                                    {msg.toolCall.status === "completed" ? (
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                            <CheckCircle2 size={16} />
                                            <span>Budget updated successfully.</span>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-neutral-400 text-xs uppercase tracking-wider mb-2">
                                                <Wallet size={12} />
                                                Financial Parameters
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1">
                                                    <label className="text-[10px] text-neutral-500">Max Rent (JPY)</label>
                                                    <input 
                                                        type="number" 
                                                        value={budgetForm.maxRent}
                                                        onChange={(e) => setBudgetForm({...budgetForm, maxRent: Number(e.target.value)})}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-cyan-500/50 outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] text-neutral-500">Monthly Living (JPY)</label>
                                                    <input 
                                                        type="number" 
                                                        value={budgetForm.monthlyLiving}
                                                        onChange={(e) => setBudgetForm({...budgetForm, monthlyLiving: Number(e.target.value)})}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-cyan-500/50 outline-none"
                                                    />
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleBudgetUpdate(msg.id)}
                                                className="w-full flex items-center justify-center gap-2 bg-white text-black py-2 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                                            >
                                                Update Parameters
                                                <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tool Call Render: Interests Update */}
                            {msg.toolCall?.type === "update_interests" && (
                                <div className="mt-4 p-4 bg-black/20 rounded-xl border border-white/10 w-full">
                                    {msg.toolCall.status === "completed" ? (
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                            <CheckCircle2 size={16} />
                                            <span>Interests added to profile.</span>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-neutral-400 text-xs uppercase tracking-wider mb-2">
                                                <Sparkles size={12} />
                                                Profile Update
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {msg.toolCall.data?.interests?.map((interest: string, idx: number) => (
                                                    <span key={idx} className="text-xs bg-violet-500/20 text-violet-300 px-2 py-1 rounded border border-violet-500/20">
                                                        {interest}
                                                    </span>
                                                ))}
                                            </div>
                                            <button 
                                                onClick={() => handleInterestUpdate(msg.id)}
                                                className="w-full flex items-center justify-center gap-2 bg-white text-black py-2 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                                            >
                                                Confirm & Add
                                                <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tool Call Render: General Memory Update */}
                            {msg.toolCall?.type === "update_memory" && (
                                <div className="mt-4 p-4 bg-black/20 rounded-xl border border-white/10 w-full">
                                    {msg.toolCall.status === "completed" ? (
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                            <CheckCircle2 size={16} />
                                            <span>Information logged to Neural Bank.</span>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-neutral-400 text-xs uppercase tracking-wider mb-2">
                                                <Save size={12} />
                                                Log Information
                                            </div>
                                            <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-sm text-neutral-300 italic">
                                                "{msg.toolCall.data?.memory}"
                                            </div>
                                            <button 
                                                onClick={() => handleMemoryUpdate(msg.id)}
                                                className="w-full flex items-center justify-center gap-2 bg-white text-black py-2 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                                            >
                                                Confirm & Log
                                                <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tool Call Render: Link Analysis */}
                            {msg.toolCall?.type === "analyze_link" && (
                                <div className="mt-4 p-4 bg-black/20 rounded-xl border border-white/10 w-full">
                                    {msg.toolCall.status === "completed" ? (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                                <CheckCircle2 size={16} />
                                                <span>Analysis Complete</span>
                                            </div>
                                            
                                            <div className="bg-white/5 p-3 rounded-lg border border-white/10 space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-violet-300 px-2 py-0.5 bg-violet-500/20 rounded uppercase tracking-wider">
                                                        {msg.toolCall.data?.category || "Resource"}
                                                    </span>
                                                    <a href={msg.toolCall.data?.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:underline flex items-center gap-1 truncate text-white">
                                                        {msg.toolCall.data?.title || "Web Resource"}
                                                        <ExternalLink size={12} className="text-neutral-500" />
                                                    </a>
                                                </div>
                                                <p className="text-xs text-neutral-400 line-clamp-3">
                                                    {msg.toolCall.data?.summary}
                                                </p>
                                            </div>

                                            <button 
                                                onClick={() => saveAnalyzedLink(msg.toolCall!.data)}
                                                className="w-full flex items-center justify-center gap-2 bg-white text-black py-2 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                                            >
                                                Save to Neural Bank
                                                <Save size={14} />
                                            </button>
                                        </div>
                                    ) : msg.toolCall.status === "failed" ? (
                                        <div className="flex items-center gap-2 text-red-400 text-sm">
                                            <span>Failed to analyze link.</span>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-neutral-400 text-xs uppercase tracking-wider mb-2">
                                                <LinkIcon size={12} />
                                                Analyzing Resource
                                            </div>
                                            <div className="bg-white/5 p-3 rounded-lg border border-white/10 flex items-center gap-3">
                                                <div className="p-2 bg-white/10 rounded-full">
                                                    <Loader2 size={16} className="animate-spin text-violet-400" />
                                                </div>
                                                <div className="text-xs text-neutral-400 truncate">
                                                    {msg.toolCall.data?.url}
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleLinkAnalysis(msg.id, msg.toolCall!.data!.url)}
                                                className="w-full flex items-center justify-center gap-2 bg-white text-black py-2 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                                            >
                                                Start Analysis
                                                <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tool Call Render: Task Creation */}
                            {msg.toolCall?.type === "create_task" && (
                                <div className="mt-4 p-4 bg-black/20 rounded-xl border border-white/10 w-full">
                                    {msg.toolCall.status === "completed" ? (
                                        <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                            <CheckCircle2 size={16} />
                                            <span>Task created successfully.</span>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-neutral-400 text-xs uppercase tracking-wider mb-2">
                                                <ListTodo size={12} />
                                                Create Task
                                            </div>
                                            <div className="space-y-3">
                                                <div className="space-y-1">
                                                    <label className="text-[10px] text-neutral-500">Title</label>
                                                    <input
                                                        type="text"
                                                        value={pendingTask.title}
                                                        onChange={(e) => setPendingTask({...pendingTask, title: e.target.value})}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-violet-500/50 outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] text-neutral-500">Priority</label>
                                                    <select
                                                        value={pendingTask.priority}
                                                        onChange={(e) => setPendingTask({...pendingTask, priority: e.target.value as any})}
                                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white focus:border-violet-500/50 outline-none"
                                                    >
                                                        <option value="urgent" className="bg-neutral-900">Urgent</option>
                                                        <option value="this_week" className="bg-neutral-900">This Week</option>
                                                        <option value="upcoming" className="bg-neutral-900">Upcoming</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleTaskCreate(msg.id)}
                                                className="w-full flex items-center justify-center gap-2 bg-white text-black py-2 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors"
                                            >
                                                Create Task
                                                <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            );
        })}

        {isTyping && (
             <div className="flex gap-4 max-w-[80%] mr-auto">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Bot size={14} className="animate-pulse" />
                </div>
                <div className="flex items-center gap-1 h-10 px-4 bg-white/5 rounded-2xl rounded-tl-sm border border-white/5">
                    <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce" />
                </div>
             </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/5 border-t border-white/5">
        <div className="relative">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask NomadOS..."
                className="w-full bg-black/20 border border-white/10 rounded-full py-3 pl-6 pr-12 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all placeholder:text-neutral-600"
            />
            <button 
                onClick={handleSend}
                disabled={!input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white text-black rounded-full hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all"
            >
                <Send size={14} />
            </button>
        </div>
      </div>
    </div>
  );
}
