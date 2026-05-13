/*******************************************************
 *  Smart Restaurant Backend - Ultimate Final Version
 *******************************************************/

require("dotenv").config();

const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");

const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

/* =====================================================
   CORS
===================================================== */

app.use(cors());

/* =====================================================
   BODY PARSER
===================================================== */

app.use(express.json({ limit: "200mb" }));

app.use(
  express.urlencoded({
    limit: "200mb",
    extended: true,
  })
);

/* =====================================================
   ENV VARIABLES
===================================================== */

const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME;
const port = process.env.PORT || 5000;
const host = process.env.HOST || "0.0.0.0";

let db;

/* =====================================================
   JWT TOKEN
===================================================== */

function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES || "7d",
    }
  );
}

/* =====================================================
   AUTH MIDDLEWARE
===================================================== */

function authenticateUser(req, res, next) {
  const authHeader = req.headers.authorization;

  if (
    !authHeader ||
    !authHeader.startsWith("Bearer ")
  ) {
    return res.status(401).json({
      message: "No token provided",
    });
  }

  try {
    const token = authHeader.split(" ")[1];

    req.user = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
}

/* =====================================================
   ADMIN MIDDLEWARE
===================================================== */

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access only",
    });
  }

  next();
}

/* =====================================================
   START SERVER
===================================================== */

async function startServer() {
  try {
    console.log("🔄 Connecting to MongoDB...");

    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();

    db = client.db(dbName);

    console.log("✅ MongoDB Connected");

/* =====================================================
   TEST ROUTE
===================================================== */

    app.get("/", (req, res) => {
      res.send(
        "🚀 Smart Restaurant Backend Running"
      );
    });

/* =====================================================
   REGISTER
===================================================== */

    app.post(
      "/api/users/register",
      async (req, res) => {
        try {
          const {
            name,
            email,
            password,
            adminKey,
          } = req.body;

          if (
            !name ||
            !email ||
            !password
          ) {
            return res.status(400).json({
              message:
                "All fields are required",
            });
          }

          const existingUser =
            await db
              .collection("users")
              .findOne({
                email,
              });

          if (existingUser) {
            return res.status(400).json({
              message:
                "Email already registered",
            });
          }

          const hashedPassword =
            await bcrypt.hash(
              password,
              10
            );

          let role = "customer";

          if (
            adminKey &&
            adminKey.trim() ===
              process.env.ADMIN_SECRET.trim()
          ) {
            role = "admin";
          }

          const userData = {
            name,
            email,
            password: hashedPassword,
            role,
            createdAt: new Date(),
          };

          const result =
            await db
              .collection("users")
              .insertOne(userData);

          const token =
            generateToken({
              ...userData,
              _id: result.insertedId,
            });

          res.status(201).json({
            message:
              "Registration successful",
            token,
            user: {
              id: result.insertedId,
              name,
              email,
              role,
            },
          });
        } catch (error) {
          console.error(
            "❌ Registration Error:",
            error
          );

          res.status(500).json({
            message:
              "Registration failed",
          });
        }
      }
    );

/* =====================================================
   LOGIN
===================================================== */

    app.post(
      "/api/users/login",
      async (req, res) => {
        try {
          const {
            email,
            password,
          } = req.body;

          if (
            !email ||
            !password
          ) {
            return res.status(400).json({
              message:
                "Email and password are required",
            });
          }

          const user =
            await db
              .collection("users")
              .findOne({
                email,
              });

          if (!user) {
            return res.status(400).json({
              message:
                "Invalid email",
            });
          }

          const isMatch =
            await bcrypt.compare(
              password,
              user.password
            );

          if (!isMatch) {
            return res.status(400).json({
              message:
                "Invalid password",
            });
          }

          const token =
            generateToken(user);

          res.json({
            message:
              "Login successful",
            token,
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
            },
          });
        } catch (error) {
          console.error(
            "❌ Login Error:",
            error
          );

          res.status(500).json({
            message:
              "Login failed",
          });
        }
      }
    );

/* =====================================================
   USER PROFILE
===================================================== */

    app.get(
      "/api/users/me",
      authenticateUser,
      async (req, res) => {
        try {
          const user =
            await db
              .collection("users")
              .findOne({
                _id: new ObjectId(
                  req.user.id
                ),
              });

          if (!user) {
            return res.status(404).json({
              message:
                "User not found",
            });
          }

          res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          });
        } catch (error) {
          console.error(error);

          res.status(500).json({
            message:
              "Failed to fetch profile",
          });
        }
      }
    );

/* =====================================================
   MENU ROUTES
===================================================== */

    app.get(
      "/api/menu",
      async (req, res) => {
        try {
          const menu =
            await db
              .collection("menu")
              .find()
              .toArray();

          res.json(menu);
        } catch (error) {
          console.error(
            "❌ Fetch Menu Error:",
            error
          );

          res.status(500).json({
            message:
              "Failed to fetch menu",
          });
        }
      }
    );

    app.post(
      "/api/menu",
      authenticateUser,
      requireAdmin,
      async (req, res) => {
        try {
          const {
            name,
            category,
            price,
            description,
            image,
            rating,
          } = req.body;

          if (
            !name ||
            !category ||
            !price
          ) {
            return res.status(400).json({
              message:
                "Missing fields",
            });
          }

          const newItem = {
            name,
            category,
            price: Number(price),
            description,
            image: image || "",
            rating: rating || 0,
            reviews: [],
            createdAt: new Date(),
          };

          const result =
            await db
              .collection("menu")
              .insertOne(newItem);

          res.status(201).json({
            message:
              "Menu item added",
            id: result.insertedId,
          });
        } catch (error) {
          console.error(
            "❌ Add Menu Error:",
            error
          );

          res.status(500).json({
            message:
              "Failed to add menu item",
          });
        }
      }
    );

/* =====================================================
   SERVER LISTEN
===================================================== */

    app.listen(port, host, () => {
      console.log(
        `🚀 Server running on http://${host}:${port}`
      );
    });

  } catch (error) {
    console.error(
      "❌ Server Startup Failed:",
      error
    );
  }
}

startServer();