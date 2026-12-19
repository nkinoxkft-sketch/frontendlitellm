import { memo } from "react"
import { marked } from 'marked';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from "./dashboard";
import './Messages.css'

import Markdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css'; // vagy tetszőleges téma

const remarkPlugins = [remarkGfm]; // stabil referencia, ne inline tömb legyen
const rehypePlugins = [rehypeHighlight];

function splitIntoBlocks(markdown: string): string[] {

  return marked.lexer(markdown).map((token) => token.raw);

}

const MarkDownMemoRow = memo(function MarkDownMemoRow({ content, id }: { content: string; id: string }) {
  return (
    <div className="gemini-markdown" data-message-id={id}>
      <Markdown
        rehypePlugins={[rehypeHighlight]}
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => {
            if (!src) return null;
            return (
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block my-2"
              >
                <img
                  src={src}
                  alt={alt || 'generated image'}
                  className="max-w-full rounded-lg cursor-pointer"
                  loading="lazy"
                />
              </a>
            );
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
});

const ProcessStream = ( { content, id } : { content: string, id: number | string} ) => {

  const processedData = splitIntoBlocks(content)
  

  return(
    <div>
      {processedData.map((item, i) => (
        <MarkDownMemoRow id={`${id}-${i}`} key={`${id}-${i}`} content={item}/>
      ))}
    </div>
  )

}

export const Messages = memo(function Messages({content, streaming}: { content: Message[], streaming: boolean }){

    const items = Array.isArray(content) ? content : [];
    
    return (
        <div className="messages-container">
            {items.map((item, idx) => {
                const files = Array.isArray(item.file)
                    ? item.file
                    : item.file
                    ? [item.file]
                    : [];
                const hasFiles = files.length > 0;
                const isLast = idx === items.length - 1;
                const showThinkingBubble = isLast && streaming && !item.answare;
                const showInlineIndicator = isLast && streaming && Boolean(item.answare);

                return (
                    <div key={item.id || idx} className="message-pair">
                        {/* USER blokk (csak ha van file vagy prompt) */}
                        {(hasFiles || item.prompt) && (
                            <div className="message-row user-row">
                                <div className="message-bubble user-bubble">
                                    {hasFiles && (
                                        <div className="message-files">
                                            {files.map((f: any, i: number) => (
                                                <MessageFile key={i} file={f} />
                                            ))}
                                        </div>
                                    )}
                                    {item.prompt && (
                                        <div className="message-prompt">{item.prompt}</div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* AI blokk (csak ha van answare) */}
                        {item.answare && (
                            <div className="message-row ai-row">
                                <div className="message-bubble ai-bubble">
                                    <ProcessStream content={item.answare} id={item.id} />
                                    {showInlineIndicator && (
                                        <span className="streaming-inline-badge" aria-live="polite">
                                            <span className="thinking-dots">
                                                <i />
                                                <i />
                                                <i />
                                            </span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* THINKING blokk (streaming aktív, de még nincs answare) */}
                        {showThinkingBubble && (
                            <div className="message-row ai-row">
                                <div className="message-bubble ai-bubble thinking-bubble" role="status" aria-live="polite">
                                    <span className="thinking-spinner" aria-hidden="true" />
                                    <span className="thinking-label">Thinking</span>
                                    <span className="thinking-dots" aria-hidden="true">
                                        <i />
                                        <i />
                                        <i />
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    )

    
}) 

import { useEffect, useState } from 'react';

type FileLike =
    | string
    | File
    | { originalName?: string; fileurl?: string; name?: string; url?: string };

function MessageFile({ file }: { file: FileLike }) {
    const [localUrl, setLocalUrl] = useState<string | null>(null);

    // Helyi File objektumhoz (küldés utáni azonnali megjelenítés) blob URL
    useEffect(() => {
        if (file instanceof File) {
            const url = URL.createObjectURL(file);
            setLocalUrl(url);
            return () => URL.revokeObjectURL(url);
        }
        setLocalUrl(null);
    }, [file]);

    let name = 'file';
    let href: string | null = null;

    if (file instanceof File) {
        name = file.name;
        href = localUrl;
    } else if (typeof file === 'string') {
        name = file.split('/').pop() || file;
    } else {
        // Backendről jövő alak: { originalName, fileurl }
        const rawName = file.originalName || file.name || 'file';
        const UUID_PREFIX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i;

        const cleanName = (raw: string) => (raw.split('/').pop() || raw).replace(UUID_PREFIX, '');
        name = cleanName(rawName);
        href = file.fileurl || file.url || null;
    }

    if (!href) {
        return <div className="message-file">{name}</div>;
    }

    return (
        <a
            className="message-file message-file-link"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title="Megnyitás új lapon"
        >
            {name}
        </a>
    );
}