import { useCallback  } from 'react'
import './Textarea.css'



export const Textarea = ({setStreaming, setPrompt, abortControllerRef, prompt, handleSend} :
     {setStreaming: React.Dispatch<React.SetStateAction<boolean>>, setPrompt: React.Dispatch<React.SetStateAction<string>>
         abortControllerRef: React.RefObject<AbortController | null>, prompt: string,
            handleSend: ()=> void })  => {


    const handleStop = useCallback(()=> {

        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
        setStreaming(false);

    },[setStreaming])


    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) =>{

        setPrompt(e.target.value)

    }

    const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {

        if(e.key === 'Enter' && !e.shiftKey){

            e.preventDefault();

            await handleSend();

        }
    }

    return(
        <textarea
            className="textarea"
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            value={prompt}
        
        />
    )
}