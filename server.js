// Allow existing Render services to start from either repository root or backend/.
process.chdir(require("node:path").join(__dirname, "backend"));
require("./backend/server").start();
