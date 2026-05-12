import app from "./src/app.js";
import connectToDB from "./src/config/database.js"

connectToDB()

app.listen(3000, async ()=>{
    console.log("Server is Running on PORT : 3000")
})