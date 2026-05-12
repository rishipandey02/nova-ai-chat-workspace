// import chatModel  from "../models/chat.model.js";
// import { generateAIResponse } from "../services/ai.service.js";

// export const askAI = async (req, res) => {
//   try {
//     const { chatId, message } = req.body;
//     const chat = await chatModel.findById(chatId);

//     chat.messages.push({
//       role: "user",
//       content: message,
//     });

//     const formattedMessages = chat.messages.map((msg) => ({
//       role: msg.role,
//       content: msg.content,
//     }));

//     res.setHeader("Content-Type", "text/plain");
//     res.setHeader("Transfer-Encoding", "chunked");

//     let fullResponse = "";
//     const originalWrite = res.write.bind(res);
//     res.write = (chunk) => {
//       fullResponse += chunk;
//       originalWrite(chunk);
//     };

//     res.on("finish",async () =>{
//         chat.messages.push({
//             role:"assistant",
//             content:fullResponse
//         })
//         await chat.save()
//     })


//     // const aiResponse = await generateAIResponse(formattedMessages);
//     await generateAIResponse(formattedMessages, res);

//     //save assistent message

//     // chat.messages.push({
//     //   role: "assistant",
//     //   content: aiResponse,
//     // });

//     // await chat.save();

//     // res.json({ response: aiResponse });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       message: error.message,
//       stack:error.stack,
//     });
//   }
// };


import chatModel from "../models/chat.model.js";

import { generateAIResponse } from "../services/ai.service.js";

export const askAI = async (req, res) => {
  try {
    const { chatId, message } = req.body;

    const chat =
      await chatModel.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        message: "Chat not found",
      });
    }

    // save user message
    chat.messages.push({
      role: "user",
      content: message,
    });

    const formattedMessages =
      chat.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

    res.setHeader(
      "Content-Type",
      "text/plain"
    );

    let fullResponse = "";

    await generateAIResponse(
      formattedMessages,

      (chunk) => {
        fullResponse += chunk;

       res.write(String(chunk));
      }
    );

    // save assistant message
    chat.messages.push({
      role: "assistant",
      content: fullResponse,
    });

    await chat.save();

    res.end();
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: error.message,
      stack: error.stack,
    });
  }
};