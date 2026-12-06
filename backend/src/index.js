const pathTools = require("path");
require("dotenv").config({ path: pathTools.resolve(__dirname, "../../.env") });

const webFramework = require("express");
const crossOriginTools = require("cors");
const { pool: connectionPool } = require("./db/db");

const identityEndpoints = require("./routes/auth");
const classEndpoints = require("./routes/lessons");
const signupEndpoints = require("./routes/registrations");

const application = webFramework();
const backendPort = Number(process.env.BACKEND_PORT || 3000);
const frontendPort = Number(process.env.FRONTEND_PORT || 5173);

application.use(crossOriginTools({
  origin: process.env.CORS_ORIGIN || `http://localhost:${frontendPort}`,
  credentials: true
}));
application.use(webFramework.json());
application.use(webFramework.urlencoded({ extended: true }));

application.get("/", (request, response) => {
  response.redirect(302, `${request.protocol}://${request.hostname}:${frontendPort}`);
});

application.get("/api/health", (request, response) => {
  response.status(200).json({
    success: true,
    message: "Működik a Nyílt Nap API.",
    port: backendPort
  });
});

application.use("/api/auth", identityEndpoints);
application.use("/api/lessons", classEndpoints);
application.use("/api/registrations", signupEndpoints);

application.use((request, response) => {
  response.status(404).json({ success: false, message: "A keresett végpont nem található." });
});

application.use((problem, request, response, forwardError) => {
  console.error(problem);
  response.status(500).json({
    success: false,
    message: "Váratlan szerverhiba."
  });
});

const httpServer = application.listen(backendPort, () => {
  console.log(`Fut a Nyílt Nap backend: http://localhost:${backendPort}`);
});

const closeResources = async () => {
  httpServer.close();
  await connectionPool.end();
  process.exit(0);
};

process.on("SIGINT", closeResources);
process.on("SIGTERM", closeResources);
