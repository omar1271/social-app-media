import authRoutes from "./modules/auth/auth.controller";
import userRoutes from "./modules/user/user.controller";
import postRoutes from "./modules/post/post.controller";
import chatRoutes from "./modules/chat/chat.controller";
import { graphqlHandler } from "./graphql/handler";
import express, {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from "express";
import type { Application } from "express";
import cors from "cors";
import "dotenv/config";
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(limiter);

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/post", postRoutes);
app.use("/api/chat", chatRoutes);
app.all("/graphql", graphqlHandler);

app.use((req: Request, res: Response, next: NextFunction) => {
  return next(new Error("Invalid url or method", { cause: 404 } as any));
});

app.use(((err: any, req: Request, res: Response, next: NextFunction) => {
  const status = err.cause || 500;
  console.log({
    message: "Something went wrong",
    error: err.message,
    stack: err.stack,
  });
  return res.status(status).json({
    message: "Something went wrong",
    error: err.message,
    stack: err.stack,
  });
}) as ErrorRequestHandler);

export default app;
