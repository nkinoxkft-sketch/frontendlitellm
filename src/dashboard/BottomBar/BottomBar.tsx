import { useState, useRef, useCallback, RefObject, SetStateAction, useEffect } from 'react'
import './BottomBar.css'
import { Plus } from './controls/plus'
import { Textarea } from './Textarea'
import { Message, Session, getSessions } from '../dashboard'
import { memo } from 'react'
import { isAllowedType, isImage, MAX_FILE_SIZE, compressImage } from './Files'
import { getAccessToken, refreshAccessToken, setAccessToken } from '../../interceptor'
import VoiceRecorder from './controls/Voice'
import ModelDropdown from '../../mode'
import axios from 'axios'
import { useSub } from '../../../useStates/useSub'
import { useAuth } from '../../main'
export const BottomBar = memo(function({setSessions, setContent, setStreaming, scrollDown, sessionId, streaming} : 
    {setSessions:React.Dispatch<React.SetStateAction<Session[]>>, setContent: React.Dispatch<React.SetStateAction<Message[]>>, setStreaming: React.Dispatch<React.SetStateAction<boolean>>, 
        scrollDown: () => void, sessionId : React.RefObject<string | null>, streaming: boolean}) {
  
    const [files, setFiles] = useState<File[]>([]);
    const [voice, setVoice] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);


    const addFiles = async (incoming: FileList | null) => {
        if (!incoming || incoming.length === 0) return;

        const valid: File[] = [];
        const errors: string[] = [];

        for (const original of Array.from(incoming)) {
            if (!isAllowedType(original)) {
                errors.push(`${original.name}: unsupported file format`);
                continue;
            }

            let file = original;

            if (isImage(original)) {
                try {
                    file = await compressImage(original);
                } catch (err) {
                    console.error(err);
                    errors.push(`${original.name}: failed to process the image`);
                    continue;
                }
            }

            if (file.size > MAX_FILE_SIZE) {
                errors.push(
                    `${file.name}: file is too large (${(file.size / 1024 / 1024).toFixed(1)} MB, max 5 MB)`
                );
                continue;
            }

            valid.push(file);
        }

        if (errors.length > 0) {
            alert(errors.join("\n")); // replace with a toast / your own error handling
        }

        if (valid.length > 0) {
            setFiles((prev) => [...prev, ...valid]);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) =>{

        const pastedFiles = e.clipboardData.files;

        if(pastedFiles && pastedFiles.length > 0){
            e.preventDefault();
            void addFiles(pastedFiles);
        }

    }

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (!isDragging) setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        // Csak akkor állítsuk vissza, ha tényleg elhagytuk a .bottom-bar-t
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        addFiles(e.dataTransfer?.files);
    };

    const removeFile = (indexToRemove: number) => {
        setFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const [prompt, setPrompt] = useState('');
    const [selectedModel, setSelectedModel] = useState('gpt-5.4-nano');
    const [selectedEffort, setSelectedEffort] = useState('');

    const {sub} = useSub()
    const {isLogedIn} = useAuth()

    const abortControllerRef = useRef<AbortController | null>(null);

    const promptRef = useRef(prompt);
    promptRef.current = prompt;

    const filesRef = useRef(files);
    filesRef.current = files;

    const voiceRef = useRef(files);
    voiceRef.current = voice;

    const modelRef = useRef(selectedModel);
    modelRef.current = selectedModel;

    const effortRef = useRef(selectedEffort);
    effortRef.current = selectedEffort;

    const loggedRed = useRef(isLogedIn);
    loggedRed.current = isLogedIn;

    const subRef = useRef(sub);
    subRef.current = sub;

    const handleSend = useCallback(async ()=> {

        const currentIslogedIn = loggedRed.current;
        const currentSub = subRef.current;

        if(!currentIslogedIn){
            alert('You are not logged in')
            return;
        }

        if(!currentSub){
            alert('There is no active subscription')
            return;
        }
  
        

        scrollDown();

        setStreaming(true)

        const random = crypto.randomUUID();

        const currentPrompt = promptRef.current;
        const currentFiles = filesRef.current;
        const currentVoice = voiceRef.current;
        const currentModel = modelRef.current;
        const currentEffort = effortRef.current;

        setPrompt('')

        setFiles([]);

        setVoice([]);

        setContent(prev => [...prev, {id: random, answare: '', file: currentFiles, sessionId: '', prompt: currentPrompt}]);

        let keys = await uploadToR2(currentFiles)

        if(voiceRef.current.length > 0){
            console.log('asd')
            keys = await uploadToR2(currentVoice)

        }

        await sendPrompt(keys, setContent, abortControllerRef, currentPrompt, sessionId, currentModel, currentEffort);

        abortControllerRef.current = null;

        setStreaming(false)

        const response = await getSessions(0);
        
        setSessions(response.sessions)

    }, [scrollDown, setStreaming, setPrompt, setContent, getSessions, sendPrompt, setSessions])


    useEffect(() => {

        console.log(selectedModel)
    }, [selectedModel])

    const hasVoice = voice.length > 0;

    return (
        <div 
            className={`bottom-bar ${isDragging ? 'is-dragging' : ''}`}
            onPaste={handlePaste}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {!hasVoice && files?.length > 0 && (
                <div className="attachments">
                    {files.map((file, idx) => (
                        <div
                            key={`${file.name}-${file.lastModified}-${idx}`}
                            className="attachment-chip"
                            title={file.name}
                        >
                            <span>{file.name}</span>
                            <button
                                type="button"
                                aria-label={`Remove ${file.name}`}
                                onClick={() => removeFile(idx)}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {!hasVoice && (
                <Textarea
                    abortControllerRef={abortControllerRef}
                    setStreaming={setStreaming}
                    setPrompt={setPrompt}
                    handleSend={handleSend}
                    prompt={prompt}
                />
            )}

            <div className='controls'>
                {!hasVoice && <Plus addFiles={addFiles} />}
                <div className='model-send-warpper'>
                    {!hasVoice && (
                        <ModelDropdown
                            selectedModel={selectedModel}
                            setSelectedModel={setSelectedModel}
                            setSelectedEffort={setSelectedEffort}
                            selectedEffort={selectedEffort}
                        />
                    )}

                    <VoiceRecorder setFiles={setVoice} handleSend={handleSend} file={voice} />
                    
                    {(files.length > 0 || hasVoice || prompt) && (
                        <div>
                            <button
                                type="button"
                                className={`send-btn ${streaming ? 'is-streaming' : ''}`}
                                aria-label={streaming ? 'Stop generate' : 'Send'}
                                title={streaming ? 'Stop generate' : 'Send'}
                                onClick={handleSend}
                            >
                                {streaming ? (
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                                        <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" />
                                    </svg>
                                ) : (
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        aria-hidden="true"
                                        focusable="false"
                                    >
                                        <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="currentColor" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

})

type SseChunkPayload = {
  text?: string;
};


interface UploadUrlItem {
  uniqueFileKey: string;
  uploadUrl: string;
}

interface GetUploadUrlResponse {
  // Ha a backend közvetlenül tömböt vagy { uploads: [...] } / { data: [...] } objektumot ad vissza,
  // ezt igazítsd a pontos válaszformátumodhoz
  uploads?: UploadUrlItem[];
  data?: UploadUrlItem[];
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (a backend limithez igazítva)

export const uploadToR2 = async (
  files: File[],

) => {

  if (!files || files.length === 0) {
    return [];
  }

  // Méretellenőrzés minden fájlra még a hálózati kérések előtt
  const oversizedFile = files.find((file) => file.size > MAX_FILE_SIZE_BYTES);
  if (oversizedFile) {
    alert(`A(z) "${oversizedFile.name}" hangüzenet nagyobb, mint 5 MB`);
    return [];
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const authToken = getAccessToken();
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    // 1. Lépés: presigned uploadUrl-ek lekérése a backendtől az összes fájlra egyszerre
    const urlRes = await authFetch("/api/getUploadUrl", {
      method: "POST",
      headers,
      body: JSON.stringify({
        files: files.map((file) => ({
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        })),
      }),
    });

    if (!urlRes.ok) {
      throw new Error(`getUploadUrl hiba: ${urlRes.status}`);
    }

    const urlJson: GetUploadUrlResponse | UploadUrlItem[] =
      await urlRes.json();

    const items: UploadUrlItem[] = Array.isArray(urlJson)
      ? urlJson
      : urlJson.uploads ?? urlJson.data ?? [];

    if (items.length !== files.length) {
      throw new Error("Nem minden fájlhoz érkezett vissza uploadUrl");
    }

    // 2. Lépés: párhuzamos feltöltés Cloudflare R2-re PUT kérésekkel
    const uploadedKeys = await Promise.all(
      files.map(async (file, index) => {
        const target = items[index];
        if (!target?.uploadUrl || !target?.uniqueFileKey) {
          throw new Error(`Hiányzó uploadUrl vagy uniqueFileKey: ${file.name}`);
        }

        const r2Headers: Record<string, string> = {};
        if (file.type) {
          r2Headers["Content-Type"] = file.type;
        }

        const r2Res = await fetch(target.uploadUrl, {
          method: "PUT",
          headers: r2Headers,
          body: file,
        });

        if (!r2Res.ok) {
          throw new Error(`R2 feltöltési hiba (${file.name}): ${r2Res.status}`);
        }

        return target.uniqueFileKey;
      })
    );

    return uploadedKeys
  } catch (err) {
    console.error(err);
    return [];
  } 
};

const sendPrompt = async (keys: string[], setContent: React.Dispatch<React.SetStateAction<Message[]>>,  abortControllerRef: RefObject<AbortController | null>,  prompt: string, sessionId : React.RefObject<string | null>, model: string, effort: string) => {

    try{

        abortControllerRef.current = new AbortController();

        const data = {
            prompt: prompt,
            sessionId: sessionId.current,
            instruct: '',
            model: model,
            keys: keys,
            effort: effort,
        };
        const token = getAccessToken();

        const fetchConfig = {
            method: 'POST',
            signal: abortControllerRef.current.signal,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        };

        const response = await authFetch('/api/ask', fetchConfig);

        await porcessStream(response, setContent, sessionId);


    }catch (error) {

      if (error instanceof DOMException && error.name === 'AbortError') {

        console.log('SSE stream megszakítva');

      } else {

        console.error('SSE hiba:', error);

      }
    } 
}


const porcessStream = async(response: Response, setContent: React.Dispatch<SetStateAction<Message[]>>, sessionId: React.RefObject<string | null>) => {

    if(!response.ok || !response.body){
        return;
    }

    const sessiondIdFromBackend = response.headers.get('X-Session-ID');
    sessionId.current =sessiondIdFromBackend;

    if(!sessiondIdFromBackend){
        return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    setContent((prev) => {

        if(prev.length === 0) return prev

        return prev.map((obj, index)=> {

            if(index === prev.length -1){
                return {...obj, sessionId: sessiondIdFromBackend }
            }
            return obj;
        })

    });

    while (true) {

        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {

            const line = rawLine.trim();

            if (!line || !line.startsWith('data:')) continue;

            const rawData = line.slice(5).trim();

            if (!rawData || rawData === '[DONE]') continue;

            try {

            const parsed = JSON.parse(rawData) as SseChunkPayload;

            if (typeof parsed.text === 'string' && parsed.text.length > 0) {

                setContent((prev) => {

                    if(prev.length === 0) return prev

                    return prev.map((obj, index)=> {

                        if(index === prev.length -1){
                            return {...obj, answare: obj.answare + parsed.text }
                        }
                        return obj;
                    })

                });

            }
            } catch {

            }
        }
    }

    const remaining = (decoder.decode() + buffer).trim();

    if (remaining.startsWith('data:')) {
        const rawData = remaining.slice(5).trim();
        if (rawData && rawData !== '[DONE]') {
            try {
            const parsed = JSON.parse(rawData) as SseChunkPayload;
            if (parsed.text) {
                setContent((prev) => {

                    if(prev.length === 0) return prev

                    return prev.map((obj, index)=> {

                        if(index === prev.length -1){
                            return {...obj, answare: obj.answare + parsed.text }
                        }
                        return obj;
                    })

                })
            }
            } catch {
            // csonka zárósor figyelmen kívül hagyható
            }
        }
    }

}
export const authFetch = async (
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> => {
  const doFetch = (): Promise<Response> => {
    const token = getAccessToken();
    const headers = new Headers(init.headers);

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return fetch(input, { ...init, headers });
  };

  let res = await doFetch();

  if (res.status === 401 || res.status === 403) {
    try {
      await refreshAccessToken(); // shared, single-flight
    } catch {
      return res; // the session has really expired
    }
    res = await doFetch();
  }

  return res;
};