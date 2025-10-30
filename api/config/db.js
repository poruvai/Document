// db.js
import sql from "mssql";
import dotenv from "dotenv";
dotenv.config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT, 10),
  // connection / request options
  connectionTimeout: parseInt(
    process.env.DB_CONNECTION_TIMEOUT || "300000",
    10
  ), // ms
  requestTimeout: parseInt(process.env.DB_REQUEST_TIMEOUT || "600000", 10), // ms
  options: {
    encrypt: false, // Use true if you're on Azure
    trustServerCertificate: true,
    trustedConnection: true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

// Create a pool once and reuse it
const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then((pool) => {
    console.log("Connected to Database");
    return pool;
  })
  .catch((err) => {
    console.error("Database Connection Failed!", err);
    throw err;
  });

// Execute raw SQL queries
async function executeQuery(query, params = []) {
  const pool = await poolPromise;
  const request = pool.request();
  params.forEach(({ name, type, value }) => {
    request.input(name, type, value);
  });
  try {
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.error("executeQuery error:", err);
    // don't crash the process; rethrow so callers can handle
    throw err;
  }
}

// Execute stored procedures
async function executeProcedure(
  procName,
  inputParams = [],
  outputParams = [
    { name: "Status", type: sql.VarChar(10) },
    { name: "StatusMsg", type: sql.NVarChar(sql.MAX) },
  ]
) {
  const pool = await poolPromise;
  const request = pool.request();

  inputParams.forEach(({ name, type, value }) => {
    request.input(name, type, value);
  });

  outputParams.forEach(({ name, type }) => {
    request.output(name, type);
  });

  try {
    const result = await request.execute(procName);

    // If output params were provided and include Status/StatusMsg use them, else default
    const status = (result.output && result.output.Status) || 200;
    const message =
      (result.output && result.output.StatusMsg) || "Executed Successfully";

    if (
      result.recordsets &&
      result.recordsets.length > 0 &&
      result.recordsets.length === 1
    ) {
      return {
        status,
        message,
        data: result.recordsets[0],
      };
    } else if (result.recordsets && result.recordsets.length > 0) {
      return {
        status,
        message,
        data: result.recordsets,
      };
    } else {
      return { status, message, data: [] };
    }
  } catch (err) {
    // Log and return a structured error result instead of throwing an unhandled exception
    console.error(
      `executeProcedure failed for ${procName}:`,
      err && err.message ? err.message : err
    );
    return {
      status: 500,
      message: err && err.message ? err.message : "Procedure execution failed",
      data: [],
    };
  }
}

// Execute raw SQL batch (direct execution without sp_executesql)
async function executeBatch(query) {
  const pool = await poolPromise;
  const request = pool.request();
  try {
    const result = await request.batch(query);
    return result.recordset;
  } catch (err) {
    console.error("executeBatch error:", err);
    throw err;
  }
}

export { sql, executeQuery, executeProcedure, executeBatch };
