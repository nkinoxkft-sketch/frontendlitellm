import { DashboardBar } from "./DashBar.tsx";
import './DashBoard.css';
import { BottomBar } from "./BottomBar/BottomBar.tsx";
import { useCallback, useRef, useState, useEffect } from "react";
import { Messages } from "./Messages.tsx";
import { api } from "../interceptor.jsx";

export interface Session {
  id: number;
  session_crypted: string;
  session_placeholder: string;
}

export interface Message{
  id: string,
  sessionId: string,
  answare: string
  file: any[],
  prompt: string
}


export const getSessions = async (offset: number) => {

  try {
    const response = await api.get("/getSessions", {
      params: {
        limit: offset,
      },
    });

    const data = response.data;
    const list = Array.isArray(data?.sessions) ? data.sessions : [];
    const disableRequest = list.length < 20;

    return {
      disableRequest,
      sessions: list,
    };
  } catch (err) {
    console.log(err);
    return {
      disableRequest: false,
      sessions: [] as Session[],
    };
  }
};

export const getMessages = async (sessionId: string, offset: number) => {

  try {

    const response = await api.get("/getMessages", {
      params: {
        limit: offset,
        session_id: sessionId
      },
    });
    
    const data: Message[] = response.data.reply;
    console.log(data)
    const disableRequest = data.length < 10;

    return { data, disableRequest }

  } catch (err) {
    console.log(err);
    return { data: null, disableRequest: false }
  }


}

export const Dashboard = () => {

    const [sessions, setSessions] = useState<Session[]>([]);
    const [content, setContent] = useState<Message[]>([])
    const [sessionId, setSessionId] = useState<string>('');
    const sessionOffset = useRef<number>(20)

    const [streaming, setStreaming] = useState<boolean>(false);

    const contentRef = useRef<HTMLDivElement | null>(null)
    const contentOffset = useRef<number>(10)
    const disableMoreMessageReuest = useRef(false);

    const selectedSessionId = useRef<string>(null);

    const [isOpen, setIsOpen] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth > 768 : true
    );

    const handleScreenPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {

        if (!isOpen) return;
        if (e.pointerType !== "touch") return;

        if (e.target instanceof Element && e.target.closest(".navbar")) {
            return;
        }

        if (e.target instanceof Element && e.target.closest(".reopen-sidebar-btn")) {
            return;
        }
        console.log(content)
        setIsOpen(false);

    };

    const scrollDown = useCallback(()=> {
        console.log(contentRef.current)
        requestAnimationFrame(() => {
            const el = contentRef.current;
            if (!el) return;
            el.scrollTop = el.scrollHeight;
        });

    }, [])

    useEffect(() => {
      if (content.length === 0) return;
      scrollDown();
    }, [sessionId, content.length, scrollDown]);

    const isFetchingMore = useRef(false);

    const handleScroll = async () => {

        const box = contentRef.current;

        if(!box) return;

        if(box.scrollTop < 32){
        
            if(!selectedSessionId.current || isFetchingMore.current || disableMoreMessageReuest.current) return;

            const prevScrollHeight = box.scrollHeight;

            isFetchingMore.current = true;
            console.log(contentOffset.current)
            const response = await getMessages(selectedSessionId.current, contentOffset.current + 10);
            if(!response.data) return;
            
            disableMoreMessageReuest.current = response?.disableRequest;
            contentOffset.current += 10

            setContent(prev => [...response.data, ...prev]);

            requestAnimationFrame(() => {
                const currentBox = contentRef.current;
                if (!currentBox) return;
                const heightDiff = currentBox.scrollHeight - prevScrollHeight;
                currentBox.scrollTop += heightDiff;
            });

            isFetchingMore.current = false;

        }


    }

    const resetBlock = () => {

        contentOffset.current = 10;
        disableMoreMessageReuest.current = false;

    }

  

    return (
        
        <div className={`dashboard-flex ${!isOpen ? "sidebar-closed" : ""}`} onPointerDown={handleScreenPointerDown}>
          
          
            <div className="navbar">
                <DashboardBar setIsOpen={setIsOpen} setContent={setContent}  selectedSessionId={selectedSessionId} 
                scrollDown={scrollDown} sessions={sessions} setSessions={setSessions} resetBlock={resetBlock}  setSessionId={setSessionId}/>
            </div>

            {isOpen && (
            <div
                className="mobile-backdrop"
                onClick={() => setIsOpen(false)}
                aria-hidden="true"
            />
            )}

            <main className="main-flex">
              {!isOpen && (
                  <button
                  type="button"
                  className="reopen-sidebar-btn"
                  onClick={() => setIsOpen(true)}
                  aria-label="Open sidebar"
                  title="Open sidebar"
                  >
                  ☰
                  </button>
              )}

              <div className="output-flex" ref={contentRef} onScroll={handleScroll}>
                  <Messages content={content} streaming={streaming}/>
              </div>
              <div className="bottom-flex">
                  <BottomBar setSessions={setSessions} setContent={setContent} setStreaming={setStreaming} streaming={streaming}
                  sessionId={selectedSessionId} scrollDown={scrollDown} />
              </div>
            </main>
        </div>
    );

}