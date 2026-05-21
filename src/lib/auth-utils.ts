// src/lib/auth-utils.ts
// Security utilities for tokens, OTPs, and password validation
import crypto from "crypto";

// Generate a secure random token
export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

// Generate a 6-digit OTP
export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Hash a token/OTP for storage (don't store plaintext)
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// Password strength validation
export interface PasswordValidation {
  valid: boolean;
  errors: string[];
}

export function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];
  if (password.length < 8) errors.push("At least 8 characters required");
  if (!/[A-Z]/.test(password)) errors.push("At least one uppercase letter required");
  if (!/[a-z]/.test(password)) errors.push("At least one lowercase letter required");
  if (!/[0-9]/.test(password)) errors.push("At least one number required");
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) errors.push("At least one special character required");
  return { valid: errors.length === 0, errors };
}

// Validate email format
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate phone format (Indian: 10 digits, optionally with +91)
export function validatePhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
}

// Normalize phone number
export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");
  if (cleaned.startsWith("+91")) return cleaned;
  if (cleaned.length === 10) return "+91" + cleaned;
  return cleaned;
}
