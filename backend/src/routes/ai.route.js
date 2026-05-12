import {Router} from 'express'

import { askAI } from '../controller/ai.controller.js'
import {isAuthenticated} from '../middleware/auth.middleware.js'

const aiRouter = Router()

aiRouter.post("/",isAuthenticated, askAI)

export default aiRouter