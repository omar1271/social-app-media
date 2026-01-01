import connectMongoose from "./database/database.connection";
import app from "./app";
import "dotenv/config";
import { initializeGateway } from "./modules/gateway/gateway.module";

const port: number = Number(process.env.PORT);

(async (): Promise<void> => {
  await connectMongoose();
  const httpServer = app.listen(port, () => {
    console.log(` Server is running on port ${port}`);
  });
  const io = initializeGateway(httpServer);
})();
