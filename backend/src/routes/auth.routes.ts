import { Router } from "express";
import { login, logout, me, refresh, register } from "../controllers/auth.controller";
import { authMiddleware } from "../middleware/authMiddleware";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.get("/me", authMiddleware, me);

export { authRouter };
