import "dotenv/config";
import connectDB from "./config/db.js";
import app from "./app.js";
const PORT=Number(process.env.PORT||5000);
const startServer=async()=>{await connectDB();app.listen(PORT,()=>console.log("API server listening on port "+PORT));};
startServer().catch(error=>{console.error("Unable to start API server:",error);process.exit(1);});
