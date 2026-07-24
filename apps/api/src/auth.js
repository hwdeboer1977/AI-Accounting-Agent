// apps/api/src/auth.js
// Single demo account. Not production-grade — a showcase login only.
import jwt from "jsonwebtoken";
import { config } from "./config.js";

export function login(email, password) {
  if (email !== config.auth.email || password !== config.auth.password) {
    return null;
  }
  const token = jwt.sign({ sub: email }, config.auth.jwtSecret, {
    expiresIn: config.auth.tokenTtl,
  });
  return { token, user: { email } };
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, config.auth.jwtSecret);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}
