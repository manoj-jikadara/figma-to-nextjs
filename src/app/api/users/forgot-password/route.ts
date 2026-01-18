import { NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email });

    // Don't reveal if user exists or not for security
    if (!user) {
      return NextResponse.json(
        { message: "If an account exists with that email, we've sent a password reset link." },
        { status: 200 }
      );
    }

    // Check if user is Google OAuth only (no password set)
    // Allow them to set a password via reset flow
    if (user.provider === "google" && !user.password) {
      // Generate reset token for Google OAuth users to set password
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
      const resetPasswordExpires = Date.now() + 3600000; // 1 hour

      user.resetPasswordToken = resetPasswordToken;
      user.resetPasswordExpires = new Date(resetPasswordExpires);
      await user.save();

      // Send email
      try {
        await sendPasswordResetEmail(user.email, resetToken);
      } catch (emailError) {
        console.error("Email error:", emailError);
      }

      return NextResponse.json(
        { message: "If an account exists with that email, we've sent a password reset link." },
        { status: 200 }
      );
    }

    // Regular password reset for existing password users
    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const resetPasswordExpires = Date.now() + 3600000; // 1 hour

    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpires = new Date(resetPasswordExpires);
    await user.save();

    // Send email
    try {
      await sendPasswordResetEmail(user.email, resetToken);
    } catch (emailError) {
      console.error("Email error:", emailError);
      // Still return success to not reveal if user exists
    }

    return NextResponse.json(
      { message: "If an account exists with that email, we've sent a password reset link." },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
