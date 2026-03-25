"use client";

import { useChat } from "ai/react";
import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import { LanguageToggle, type Lang } from "./components/LanguageToggle";

const translations = {
  en: {
    welcomeHeading: "Ask the Sparrow Deck",
    welcomeDescription:
      "Ask any question about the presentation and get an instant answer with slide references.",
    placeholder: "Ask anything about Project Sparrow",
    footer: "Based on the KPN Sparrow deck · answers include slide references",
  },
  nl: {
    welcomeHeading: "Stel je vraag over het Sparrow Deck",
    welcomeDescription:
      "Stel een vraag over de presentatie en ontvang direct een antwoord met verwijzingen naar de juiste slides.",
    placeholder: "Stel een vraag over Project Sparrow",
    footer: "Gebaseerd op het KPN Sparrow deck · antwoorden bevatten slide-verwijzingen",
  },
};

type TabId = "chat" | "pdf" | "mobile" | "kpncom" | "video";

const TABS: { id: TabId; label: string }[] = [
  { id: "chat", label: "Chat" },
  { id: "pdf", label: "Sparrow PDF" },
  { id: "mobile", label: "Mobile App" },
  { id: "kpncom", label: "KPN.com" },
  { id: "video", label: "Video" },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("chat");
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("kpn_lang");
    if (saved === "nl") setLang("nl");
  }, []);

  const updateLang = (l: Lang) => {
    setLang(l);
    localStorage.setItem("kpn_lang", l);
  };

  const [menuOpen, setMenuOpen] = useState(false);

  const handleTabSelect = (id: TabId) => {
    setActiveTab(id);
    setMenuOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header + Tab Bar */}
      <header className="flex items-center px-4 md:px-6 border-b border-gray-100 gap-4 md:gap-6">
        <KPNLogo />

        {/* Desktop tabs */}
        <nav className="hidden md:flex flex-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "text-kpn-green border-b-2 border-kpn-green -mb-px"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 ml-auto">
          <LanguageToggle lang={lang} setLang={updateLang} />
          {/* Hamburger — mobile only */}
          <button
            className="md:hidden flex flex-col justify-center gap-1.5 w-8 h-8"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
          >
            <span className={`block h-0.5 bg-gray-700 transition-all ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block h-0.5 bg-gray-700 transition-all ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 bg-gray-700 transition-all ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </header>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden border-b border-gray-100 bg-white shadow-sm">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabSelect(tab.id)}
              className={`w-full text-left px-6 py-3.5 text-sm font-medium border-b border-gray-50 last:border-0 ${
                activeTab === tab.id ? "text-kpn-green" : "text-gray-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "chat" && <ChatTab lang={lang} />}
        {activeTab === "pdf" && <PdfTab />}
        {activeTab === "mobile" && <FigmaTab url="https://embed.figma.com/proto/LAYLiWHf2FlxLthP54EK5k/Design-System-Masterfile-_-KPN?node-id=29633-44088&p=f&viewport=162%2C503%2C0.08&scaling=scale-down&content-scaling=fixed&starting-point-node-id=29633%3A44088&show-proto-sidebar=1&page-id=29586%3A30631&embed-host=share" />}
        {activeTab === "kpncom" && <FigmaTab url="https://embed.figma.com/proto/BONZGd1C2rwGIsQ0S1StVW/KPN-%E2%80%94-Veilig-Thuis-%E2%80%94-Web?page-id=41%3A31176&node-id=633-6512&p=f&viewport=921%2C853%2C0.04&scaling=scale-down&content-scaling=fixed&starting-point-node-id=633%3A6512&show-proto-sidebar=1&embed-host=share" />}
        {activeTab === "video" && <VideoTab />}
      </div>
    </div>
  );
}

// ── Chat Tab ──────────────────────────────────────────────────────────────────

function ChatTab({ lang }: { lang: Lang }) {
  const t = translations[lang];
  const { messages, input, handleInputChange, handleSubmit, isLoading } =
    useChat({ api: "/api/chat", body: { lang } });
  const bottomRef = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (!started) setStarted(true);
    handleSubmit(e);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <main className="flex-1 overflow-y-auto">
        {!started ? (
          <WelcomeScreen t={t} />
        ) : (
          <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex animate-message ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-kpn-green flex items-center justify-center mr-3 mt-0.5 flex-shrink-0 shadow-sm">
                    <span className="text-white text-xs font-bold font-extended">K</span>
                  </div>
                )}
                <div
                  className={`max-w-[82%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-kpn-green text-white font-medium"
                      : "bg-gray-50 text-gray-800 border border-gray-100"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-headings:my-2">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    m.content
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-message">
                <div className="w-8 h-8 rounded-full bg-kpn-green flex items-center justify-center mr-3 flex-shrink-0 shadow-sm">
                  <span className="text-white text-xs font-bold font-extended">K</span>
                </div>
                <div className="bg-gray-50 px-4 py-3 rounded-xl border border-gray-100">
                  <Dots />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </main>

      <div className="border-t border-gray-100 px-4 py-4 bg-white">
        <form onSubmit={onSubmit} className="max-w-2xl mx-auto flex items-center gap-2">
          <textarea
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={t.placeholder}
            rows={1}
            className="flex-1 resize-none border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-kpn-green focus:ring-1 focus:ring-kpn-green transition-colors placeholder:text-gray-400 text-[16px] md:text-sm"
            style={{ minHeight: "48px", maxHeight: "160px" }}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="flex-shrink-0 w-11 h-11 rounded-xl bg-kpn-green text-white flex items-center justify-center hover:bg-kpn-green-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <SendIcon />
          </button>
        </form>
        <p className="max-w-2xl mx-auto text-xs text-gray-400 mt-2">{t.footer}</p>
      </div>
    </div>
  );
}

// ── PDF Tab ───────────────────────────────────────────────────────────────────

function PdfTab() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
  }, []);

  if (isMobile) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-6 text-center">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#009900" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <a
          href="/presentation.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 bg-kpn-green text-white rounded-xl font-medium text-sm"
        >
          Open Sparrow PDF
        </a>
        <p className="text-gray-400 text-xs">Opens in your browser's PDF viewer</p>
      </div>
    );
  }

  return (
    <iframe src="/presentation.pdf" className="w-full h-full border-0" title="Sparrow PDF" />
  );
}

// ── Figma Tab ─────────────────────────────────────────────────────────────────

function FigmaTab({ url }: { url: string }) {
  return (
    <iframe
      src={url}
      className="w-full h-full border-0"
      allowFullScreen
      title="Figma prototype"
    />
  );
}

// ── Video Tab ─────────────────────────────────────────────────────────────────

function VideoTab() {
  return (
    <div className="flex items-center justify-center h-full bg-black">
      <video
        src="/api/video"
        controls
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </div>
  );
}

// ── Shared components ─────────────────────────────────────────────────────────

function WelcomeScreen({ t }: { t: typeof translations.en }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 text-center animate-welcome">
      <Image src="/kpn-logo.png" alt="KPN" width={130} height={65} className="mb-8" />
      <h1 className="font-extended font-black text-kpn-green text-4xl leading-tight mb-3">
        {t.welcomeHeading}
      </h1>
      <p className="text-gray-400 text-base max-w-xs leading-relaxed">{t.welcomeDescription}</p>
    </div>
  );
}

function KPNLogo() {
  return <Image src="/kpn-logo.png" alt="KPN" width={72} height={36} />;
}

function SendIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function Dots() {
  return (
    <div className="flex gap-1 items-center h-5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
