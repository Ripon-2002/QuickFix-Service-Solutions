require("dotenv").config();
const http = require("http");
const { app } = require("./app");
const { initSocket } = require("./socket/socket");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// ✅ Save socket helpers (emitToUser)
const socketHelpers = initSocket(server);

// ✅ Make it accessible inside controllers via req.app
app.set("socket", socketHelpers);

server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
