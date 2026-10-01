import app from "./src/app.js";
import connectToDB from "./src/config/database.js";
import config from "./src/config/config.js";

const startServer = async () => {
  try {
    await connectToDB();

    app.listen(config.PORT, () => {
      console.log(
        `Server is running on PORT: ${config.PORT}`,
      );
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error,
    );

    process.exit(1);
  }
};

startServer();