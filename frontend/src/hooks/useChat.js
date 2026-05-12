import { useDispatch } from "react-redux";
import {
  appendMessage,
  replaceLastMessage,
  setCurrentChat,
  updateChat,
} from "../features/chats/state/chat.slice";
import { saveMessage } from "../services/chat.api";
import { askAIStream } from "../services/ai.api";

export const useChat = () => {
  const dispatch = useDispatch();


  async function handleSendMessage({ chatId, content }) {
    const userMessage = {
      role: "user",
      content,
    };

    dispatch(appendMessage(userMessage));

    await saveMessage({
      chatId,
      role: "user",
      content,
    });
  }

  async function handleGetAIResponse({ chatId, content }) {
    dispatch(
      appendMessage({
        role: "user",
        content,
      }),
    );

// save user message in DB
    const updatedChat = await saveMessage({
      chatId,
      role: "user",
      content,
    });

    // update current chat from backend
    dispatch(setCurrentChat(updatedChat));
    dispatch(updateChat(updatedChat));



    dispatch(
      appendMessage({
        role: "assistant",
        content: "",
      }),
    );

    let finalContent = ""

    await askAIStream({chatId,
        message:content,
        onChunk:(chunk)=>{
            finalContent+=chunk

            dispatch(replaceLastMessage({
                role:"assistant",
                content:finalContent
            }))
        }
    })

    // const response = await askAI({ chatId, message: content });

    // dispatch(replaceLastMessage({
    //     role:"assistant",
    //     content:response.response
    // }))
  }
  return { handleSendMessage,  handleGetAIResponse};
};
