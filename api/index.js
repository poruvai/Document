import config from "./config/envConfig.js";
import express from "express";
import morgan from "morgan";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import compress from "compression";
import methodOverride from "method-override";
import helmet from "helmet";
import cors from "cors";
import routes from "./server/routes/index.routes.js";
import cron from "node-cron";
import deleteOldFiles from "./server/jobs/csvCleanup.js";

const app = express();

const allowedOrigins = config.CORS_ORIGINS ? config.CORS_ORIGINS : [];

//morgan logger
app.use(morgan("dev"));
// parse body params and attache them to req.body
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compress());
app.use(methodOverride());

// secure apps by setting various HTTP headers
app.use(helmet());

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, or same-origin)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log("CORS blocked origin:", origin);
      console.log("Allowed origins:", allowedOrigins);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};
app.use(cors(corsOptions));

//routes
app.use("/api", routes);

//error handling
app.use((err, req, res, next) => {
  const errStatus = err.status || 500;
  const errMessage = err.message || "Something went wrong";

  if (config.NODE_ENV === "LOCAL") {
    console.log(err);
  }
  res.status(errStatus).send(errMessage);
});

//jobs scheduler
// Run daily at midnight
cron.schedule("0 0 * * *", deleteOldFiles);

//start server
const port = config.PORT || 6633;
app.listen(port, async () => {
  //connection mssql
  // await mssqlConnection();
  console.log(`Server is running on port ${port} in ${config.NODE_ENV} mode`);
});
