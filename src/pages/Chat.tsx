import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Send,
  Bot,
  User,
  ArrowRight,
  AlertOctagon,
  CornerDownRight,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

type Message = {
  id: number;
  text: string;
  sender: "user" | "ai";
  action?: "suggest_report" | "emergency";
  relatedContext?: string; // Stores the user text that triggered this action
};

export default function Chat() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Track the interaction to pass context to the report page
  const [lastUserText, setLastUserText] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello. I am Guardian AI. I am here to listen without judgment. Your messages are sent to Google Gemini to write my replies, so please leave out names and addresses. If you are in danger right now, call 112.",
      sender: "ai",
    },
  ]);

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const currentText = input;
    setLastUserText(currentText);

    // 1. Add User Message immediately
    const userMsg: Message = {
      id: Date.now(),
      text: currentText,
      sender: "user",
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // 2. Ask our own server, which holds the prompt and the Gemini key
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentText,
          history: messages.slice(-8).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      if (!res.ok) throw new Error(`Chat request failed (${res.status})`);
      const { text: rawResponse } = (await res.json()) as { text: string };

      // 3. Parse Hidden Tags
      let cleanText = rawResponse;
      let action: Message["action"] = undefined;

      if (rawResponse.includes("||SUGGEST_REPORT||")) {
        action = "suggest_report";
        cleanText = rawResponse.replace("||SUGGEST_REPORT||", "").trim();
      } else if (rawResponse.includes("||EMERGENCY||")) {
        action = "emergency";
        cleanText = rawResponse.replace("||EMERGENCY||", "").trim();
      }

      // 4. Update UI with AI Response
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: cleanText,
          sender: "ai",
          action,
          relatedContext: currentText, // Attach user context for auto-fill
        },
      ]);
    } catch (error) {
      console.error("Gemini Error:", error);
      toast.error("Guardian AI connection unstable.");
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: "I'm sorry, I can't reply right now. Please try again in a moment. If you are in danger, call 112.",
          sender: "ai",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // --- NAVIGATION HANDLER ---
  const handleDraftReport = (contextText?: string) => {
    // Navigate to Report page and pass the text to auto-fill description
    navigate("/report", {
      state: {
        prefilledDescription: contextText || lastUserText,
      },
    });
  };

  return (
    // MAXIMIZED LAYOUT: Takes up all height minus the navbar (approx 80px)
    <div className="w-full max-w-7xl mx-auto px-0 md:px-4 h-[calc(100vh-80px)] flex flex-col bg-white md:bg-transparent">
      <Toaster position="top-center" />

      {/* --- PROFESSIONAL SLIM HEADER --- */}
      <div className="bg-white px-6 py-3 border-b border-slate-200 flex items-center justify-between shrink-0 md:rounded-t-2xl shadow-sm z-20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-800 leading-tight">
              Guardian AI
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded uppercase tracking-wider">
                Replies by Google Gemini
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* --- CHAT AREA (Dominates Screen) --- */}
      <div className="flex-1 bg-slate-50/50 border-x border-slate-200 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`flex gap-3 max-w-[85%] md:max-w-[70%] lg:max-w-[60%] ${
                msg.sender === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1 ${
                  msg.sender === "user"
                    ? "bg-white border border-slate-200"
                    : "bg-brand-600 text-white"
                }`}
              >
                {msg.sender === "user" ? (
                  <User className="w-4 h-4 text-slate-400" />
                ) : (
                  <Bot className="w-5 h-5" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`p-5 rounded-2xl text-sm md:text-base leading-relaxed shadow-sm ${
                  msg.sender === "user"
                    ? "bg-white text-slate-800 rounded-tr-none border border-slate-200"
                    : "bg-brand-600 text-white rounded-tl-none shadow-brand-500/20"
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* --- ACTION: SUGGEST REPORT --- */}
                {msg.action === "suggest_report" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 pt-3 border-t border-white/20"
                  >
                    <div className="flex items-center gap-2 mb-2 opacity-90">
                      <CornerDownRight className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">
                        Recommended Action
                      </span>
                    </div>
                    <button
                      onClick={() => handleDraftReport(msg.relatedContext)}
                      className="w-full bg-white text-brand-800 hover:bg-brand-50 font-bold rounded-xl p-3 flex items-center justify-between transition-all shadow-lg cursor-pointer group"
                    >
                      <div className="text-left flex flex-col">
                        <span className="flex items-center gap-2 text-sm">
                          <ShieldCheck className="w-4 h-4 text-brand-600" />
                          Write a report
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium pl-6">
                          Fills in the form for you
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-brand-400 group-hover:translate-x-1 transition" />
                    </button>
                  </motion.div>
                )}

                {/* --- ACTION: EMERGENCY --- */}
                {msg.action === "emergency" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 bg-red-600/20 rounded-xl p-4 border border-red-500/30"
                  >
                    <div className="flex items-center gap-2 font-bold mb-2 text-white">
                      <AlertOctagon className="w-5 h-5 animate-pulse" />{" "}
                      Emergency Detected
                    </div>
                    <p className="text-xs text-white/90 mb-3">
                      Help is available 24/7. Do not hesitate.
                    </p>
                    <a
                      href="tel:112"
                      className="flex items-center justify-center gap-2 w-full bg-white text-red-600 py-3 rounded-xl font-bold text-sm hover:bg-red-50 cursor-pointer shadow-sm transition"
                    >
                      Call 112 Now
                    </a>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-brand-600 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1 items-center h-12 w-20">
              <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* --- INPUT AREA --- */}
      <div className="bg-white p-4 border-t border-slate-200 md:rounded-b-2xl md:border-x md:border-b shadow-lg z-20 shrink-0">
        <form onSubmit={handleSend} className="flex gap-3 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            aria-label="Message"
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500 transition text-base"
            disabled={isTyping}
            autoFocus
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!input.trim() || isTyping}
            className="bg-brand-600 hover:bg-brand-700 text-white p-3.5 rounded-xl transition shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-6 h-6" />
          </button>
        </form>
      </div>
    </div>
  );
}
