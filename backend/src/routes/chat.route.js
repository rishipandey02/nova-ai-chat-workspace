import { Router } from "express";
import {
  createChat,
  getChats,
  getSingleChat,
  saveMessage,
} from "../controller/chat.controller.js";

import { isAuthenticated } from "../middleware/auth.middleware.js";

const chatRouter = Router();

chatRouter.post("/", isAuthenticated, createChat);
chatRouter.get("/", isAuthenticated, getChats);

chatRouter.get("/:id", isAuthenticated, getSingleChat);
chatRouter.post("/message", isAuthenticated, saveMessage);

export default chatRouter;
