// server.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const PORT = 5000;

// Serve static files (HTML, CSS, JS) from "public" folder
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

const executeTheOnlineCode = async () => {
  return new Promise((resolve, reject) => {
    const childProcess = spawn("node", ["codebase.js"]);
    let stdData = "";
    let stdErr = "";
    let count = 0;
    childProcess.stdout.on("data", (data) => {
      stdData += data.toString() + "\n";
      console.log(count, "count");
      count = count + 1;
    });
    childProcess.stderr.on("data", (data) => {
      stdErr += data.toString();
    });
    childProcess.on("exit", (code) => {
      if (stdErr) {
        return resolve(stdErr);
      }

      console.log(`🚪 Child process exited with code ${code}`);
      return resolve(stdData);
    });
    childProcess.on("error", (err) => {
      return reject(err);
    });
  });
};

const writeCodeInFile = (givenCode) => {
  try {
    fs.writeFileSync("./codebase.js", givenCode);
    console.log("written file step-1 complete");
  } catch (error) {
    console.error(error);
  }
};

// Route for HTMX example
app.get("/hello", (req, res) => {
  res.send("<p>Hello from server 👋</p>");
});

app.post("/submit", async (req, res) => {
  try {
    const { code } = req.body;
    writeCodeInFile(code);
    const result = await executeTheOnlineCode();
    console.log(result, "this is main result");
    res.send(result);
  } catch (error) {
    console.log(error);
    res.status(400).send("bad");
  }
});

const io = new Server(server, {});

io.on("connection", (socket) => {
  console.log(socket.id);
});

// Start the server
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
