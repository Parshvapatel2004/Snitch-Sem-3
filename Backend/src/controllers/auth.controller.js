import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
};

function normalizeBankDetails(raw) {
  if (!raw) {
    return { bankName: "", bankNumber: "", ifscCode: "" };
  }
  if (typeof raw === "string") {
    return { bankName: raw.trim(), bankNumber: "", ifscCode: "" };
  }
  return {
    bankName: String(raw.bankName || "").trim(),
    bankNumber: String(raw.bankNumber || "").trim(),
    ifscCode: String(raw.ifscCode || "").trim().toUpperCase(),
  };
}

function formatUserResponse(user) {
  return {
    id: user._id,
    email: user.email,
    contact: user.contact,
    fullname: user.fullname,
    role: user.role,
    addresses: user.addresses || [],
    storeName: user.storeName,
    storeDescription: user.storeDescription,
    storeAddress: user.storeAddress,
    bankDetails: normalizeBankDetails(user.bankDetails),
    pickupAddress: user.pickupAddress,
  };
}

async function sendTokenResponse(user, res, message) {
  const token = jwt.sign(
    {
      id: user._id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );
  res.cookie("token", token, COOKIE_OPTIONS);
  res.status(200).json({
    message,
    success: true,
    user: formatUserResponse(user),
  });
}

export const register = async (req, res) => {
  const { email, contact, password, fullname, isSeller } = req.body;
  try {
    const existingUser = await userModel.findOne({
      $or: [{ email }, { contact }],
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email and contact already exists" });
    }

    const user = await userModel.create({
      email,
      contact,
      password,
      fullname,
      role: isSeller ? "seller" : "buyer",
    });

    await sendTokenResponse(user, res, "User registered successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    if (user.role === "admin") {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    await sendTokenResponse(user, res, "User Logged successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const existingToken = req.cookies?.token;
    if (existingToken) {
      try {
        const decoded = jwt.verify(existingToken, config.JWT_SECRET);
        const existingUser = await userModel.findById(decoded.id);
        if (existingUser && existingUser.role !== "admin") {
          return res.status(403).json({
            message: "Access denied. Admin credentials required.",
          });
        }
      } catch {
      }
    }

    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin credentials required.",
      });
    }

    await sendTokenResponse(user, res, "Admin logged in successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const logout = async (_req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const forgotPassword = async (req, res) => {
  try {
    const { email, fullname, newPassword } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedFullname = String(fullname || "").trim().toLowerCase();

    if (
      !normalizedEmail ||
      !normalizedFullname ||
      !newPassword ||
      String(newPassword).length < 6
    ) {
      return res.status(400).json({
        message:
          "Valid email, registered full name, and a password of at least 6 characters are required.",
      });
    }

    const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await userModel.findOne({
      email: new RegExp(`^${escapedEmail}$`, "i"),
    });

    if (
      !user ||
      user.role === "admin" ||
      String(user.fullname || "").trim().toLowerCase() !== normalizedFullname
    ) {
      return res.status(400).json({
        message: "Email and registered full name do not match.",
      });
    }

    if (user.googleId && !user.password) {
      return res.status(400).json({
        message:
          "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      message: "Password updated successfully. You can now sign in.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const googleCallback = async (req, res) => {
  const { id, displayName, emails } = req.user;
  const email = emails[0].value;

  let user = await userModel.findOne({ email });

  if (!user) {
    user = await userModel.create({
      email,
      googleId: id,
      fullname: displayName,
    });
  }
  const token = jwt.sign({ id: user._id }, config.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie("token", token, COOKIE_OPTIONS);

  res.redirect("http://localhost:5173/");
};

export const getMe = async (req, res) => {
  const user = req.user;

  res.status(200).json({
    message: "User fetched successfully",
    success: true,
    user: formatUserResponse(user),
  });
};

export const updateProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const {
      fullname,
      contact,
      addresses,
      storeName,
      storeDescription,
      storeAddress,
      bankDetails,
      pickupAddress,
    } = req.body;

    if (fullname !== undefined) user.fullname = String(fullname).trim();
    if (contact !== undefined) {
      const normalizedContact = String(contact).replace(/[\s-]+/g, "").trim();
      if (normalizedContact && !/^\d{10}$/.test(normalizedContact)) {
        return res.status(400).json({
          success: false,
          message: "Contact number must be a valid 10-digit number",
        });
      }
      user.contact = normalizedContact;
    }

    if (user.role === "buyer" && addresses !== undefined) {
      if (!Array.isArray(addresses)) {
        return res.status(400).json({
          success: false,
          message: "Addresses must be an array",
        });
      }

      const sanitized = [];
      for (const addr of addresses) {
        const fullName = String(addr?.fullName || "").trim();
        const phone = String(addr?.phone || "").replace(/[\s-]+/g, "").trim();
        const street = String(addr?.street || "").trim();
        const city = String(addr?.city || "").trim();
        const state = String(addr?.state || "").trim();
        const pincode = String(addr?.pincode || "").trim();

        if (!fullName || !street || !city || !state) {
          return res.status(400).json({
            success: false,
            message:
              "Full name, street, city, and state are required for each address",
          });
        }
        if (!/^\d{10}$/.test(phone)) {
          return res.status(400).json({
            success: false,
            message: "Address phone must be a valid 10-digit number",
          });
        }
        if (!/^\d{6}$/.test(pincode)) {
          return res.status(400).json({
            success: false,
            message: "Address pincode must be a valid 6-digit number",
          });
        }

        sanitized.push({
          ...(addr?._id ? { _id: addr._id } : {}),
          fullName,
          phone,
          street,
          city,
          state,
          pincode,
          isDefault: Boolean(addr?.isDefault),
        });
      }

      if (sanitized.length > 0) {
        const defaultIdx = sanitized.findIndex((a) => a.isDefault);
        const activeIdx = defaultIdx >= 0 ? defaultIdx : 0;
        sanitized.forEach((a, idx) => {
          a.isDefault = idx === activeIdx;
        });
      }

      user.addresses = sanitized;
    }

    if (user.role === "seller") {
      if (storeName !== undefined) user.storeName = storeName;
      if (storeDescription !== undefined) user.storeDescription = storeDescription;
      if (storeAddress !== undefined) user.storeAddress = storeAddress;
      if (bankDetails !== undefined) {
        user.bankDetails = normalizeBankDetails(bankDetails);
      }
      if (pickupAddress !== undefined) user.pickupAddress = pickupAddress;
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      success: true,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};
