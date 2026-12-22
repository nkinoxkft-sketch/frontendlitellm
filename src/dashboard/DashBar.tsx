import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../interceptor";
import { useAuth } from "../main";
import './DashBar.css';
import { Message, Session, getSessions, getMessages } from "./dashboard";
import { useSub } from "../../useStates/useSub";

export const DashboardBar = memo(function({ setIsOpen, setSessionId, setContent, setSessions, scrollDown, resetBlock, selectedSessionId, sessions, }: 
  {setIsOpen: React.Dispatch<React.SetStateAction<boolean>>, setContent: React.Dispatch<React.SetStateAction<Message[]>>, 
    setSessionId: React.Dispatch<React.SetStateAction<string>>,
    setSessions: React.Dispatch<React.SetStateAction<Session[]>>
      scrollDown: () => void, selectedSessionId: React.RefObject<string | null>, resetBlock: ()=> void, 
        sessions: Session[] }){

  const { isLogedIn, isLoading } = useAuth();

  const disableMoreSessionReuest = useRef(false);
  const offset = useRef(5);

  useEffect(() => {

    if (!isLogedIn) return;

    let cancelled = false;

    const load = async () => {
      const result = await getSessions(offset.current);
      if (cancelled || !result) return;

      disableMoreSessionReuest.current = result.disableRequest;
      setSessions(result.sessions);
    };

    void load();

    return () => {
      cancelled = true;
    };

  }, [isLogedIn]);

  const contectRef = useRef<HTMLDivElement>(null);
  const isFetchingMore = useRef(false);

  const handleScroll = async () => {
    
    const box = contectRef.current;
    if (!box) return;
    if (disableMoreSessionReuest.current || isFetchingMore.current) return;

    const distanceFromBottom = box.scrollHeight - box.clientHeight - box.scrollTop;
  
    if (distanceFromBottom <= 32) {

      isFetchingMore.current = true;
      try {
  
        const nextOffset = offset.current + 20;
        const result = await getSessions(nextOffset);
        if (!result) return;

        offset.current = nextOffset;
        disableMoreSessionReuest.current = result.disableRequest;
        setSessions((prev) => {
          const existingIds = new Set(prev.map((s: Session) => s.id));
          const uniqueNew = result.sessions.filter((s: Session) => !existingIds.has(s.id));
          return [...prev, ...uniqueNew];
        });

      } finally {
        isFetchingMore.current = false;
      }
    }
  }

  const navigate = useNavigate();

  const getContent = useCallback(async (session_id: string) => {
    if(selectedSessionId.current === session_id)return;
    selectedSessionId.current = session_id;
    setSessionId(session_id);
    const data = await getMessages(session_id, 0);

    if(!data.data) return;
    setContent(data?.data)
    scrollDown();
    resetBlock()


  },[setContent]); 

  const {
    sub,
    isLoading: subLoading,
    diffDays,
    expiryDatestring,
  } = useSub();

  const remaining = sub?.remaining ?? sub?.messages;

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }, [theme]);

const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return (
    <aside className="dash-sidebar">
      {/* Felül: Home + csukó gomb, alatta New chat */}
      <div className="dash-top">
        <div className="dash-top-actions">
          <button
            type="button"
            className="home-btn"
            aria-label="Back to main"
            title="Back to main"
            onClick={() => navigate("/")}
          >
            <svg
              viewBox="0 0 512 512"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <g
                id="Page-1"
                stroke="none"
                strokeWidth="1"
                fill="currentColor"
                fillRule="evenodd"
              >
                <g
                  id="icon"
                  fill="currentColor"
                  transform="translate(64.000000, 64.000000)"
                >
                  <path
                    id="Combined-Shape"
                    d="M320,64 L320,320 L64,320 L64,64 L320,64 Z M171.749388,128 L146.817842,128 L99.4840387,256 L121.976629,256 L130.913039,230.977 L187.575039,230.977 L196.319607,256 L220.167172,256 L171.749388,128 Z M260.093778,128 L237.691519,128 L237.691519,256 L260.093778,256 L260.093778,128 Z M159.094727,149.47526 L181.409039,213.333 L137.135039,213.333 L159.094727,149.47526 Z M341.333333,256 L384,256 L384,298.666667 L341.333333,298.666667 L341.333333,256 Z M85.3333333,341.333333 L128,341.333333 L128,384 L85.3333333,384 L85.3333333,341.333333 Z M170.666667,341.333333 L213.333333,341.333333 L213.333333,384 L170.666667,384 L170.666667,341.333333 Z M85.3333333,0 L128,0 L128,42.6666667 L85.3333333,42.6666667 L85.3333333,0 Z M256,341.333333 L298.666667,341.333333 L298.666667,384 L256,384 L256,341.333333 Z M170.666667,0 L213.333333,0 L213.333333,42.6666667 L170.666667,42.6666667 L170.666667,0 Z M256,0 L298.666667,0 L298.666667,42.6666667 L256,42.6666667 L256,0 Z M341.333333,170.666667 L384,170.666667 L384,213.333333 L341.333333,213.333333 L341.333333,170.666667 Z M0,256 L42.6666667,256 L42.6666667,298.666667 L0,298.666667 L0,256 Z M341.333333,85.3333333 L384,85.3333333 L384,128 L341.333333,128 L341.333333,85.3333333 Z M0,170.666667 L42.6666667,170.666667 L42.6666667,213.333333 L0,213.333333 L0,170.666667 Z M0,85.3333333 L42.6666667,85.3333333 L42.6666667,128 L0,128 L0,85.3333333 Z"
                  />
                </g>
              </g>
            </svg>
            <span className="brand-label">Cloudify</span>
          </button>

          <button
            type="button"
            className="collapse-btn"
            aria-label="Toggle sidebar"
            title="Close sidebar"
            onClick={() => setIsOpen(false)}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <g fill="currentColor">
                <path d="M11.726 5.263a.7.7 0 10-.952-1.026l-3.5 3.25a.7.7 0 000 1.026l3.5 3.25a.7.7 0 00.952-1.026L8.78 8l2.947-2.737z" />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M1 3.25A2.25 2.25 0 013.25 1h9.5A2.25 2.25 0 0115 3.25v9.5A2.25 2.25 0 0112.75 15h-9.5A2.25 2.25 0 011 12.75v-9.5zm2.25-.75a.75.75 0 00-.75.75v9.5c0 .414.336.75.75.75h1.3v-11h-1.3zm9.5 11h-6.8v-11h6.8a.75.75 0 01.75.75v9.5a.75.75 0 01-.75.75z"
                />
              </g>
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="new-chat-btn"
          onClick={() => {
            setContent([]);
            selectedSessionId.current = null;
            resetBlock();
          }}
        >
          <span className="new-chat-icon">+</span>
          <span>New chat</span>
        </button>
      </div>

      {/* Középen: görgethető session lista */}
      <div className="dash-section-title">Sessions</div>
      <div onScroll={handleScroll} ref={contectRef} className="dash-sessions">
        {!isLoading &&
          Array.isArray(sessions) &&
          sessions.map((item) => (
            <button
              key={item.id}
              type="button"
              className="session-item"
              title={item.session_placeholder}
              onClick={() => getContent(item.session_crypted)}
            >
              {item.session_placeholder}
            </button>
          ))}
      </div>

      {/* Lent: státusz, előfizetés, profil */}
      <div className="dash-footer">
        <div className="status-row">
          <span className="status-dot" />
          <span className="status-text">
            {isLoading ? "Checking session..." : isLogedIn ? "Online" : "Guest"}
          </span>

          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              /* nap ikon */
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              /* hold ikon */
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>
        </div>

        {isLogedIn && remaining && sub.status !== 'inactive' &&(
          <div className="plan-card">
            <div className="plan-head">
              <span className="plan-status">
                {subLoading ? "…" : sub?.status ?? "–"}
              </span>
              <span className="plan-days">
                {subLoading || diffDays == null ? "" : `${diffDays} days left`}
              </span>
            </div>

            <div className="plan-row">
              <span className="plan-label">Remaining</span>
              <span className="plan-value">
                {"$"}
                {subLoading || remaining == null
                  ? "–"
                  : Number(remaining).toFixed(2)}
              </span>
            </div>

            <div className="plan-row">
              <span className="plan-label">Expires</span>
              <span className="plan-value plan-value--plain">
                {subLoading ? "–" : expiryDatestring ?? "–"}
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
});