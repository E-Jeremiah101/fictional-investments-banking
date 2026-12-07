import Account from "../models/Account.js";
import ensureInvestmentEarningsExcludedFromBalance from "../utils/ensureInvestmentEarningsExcludedFromBalance.js";
import User from "../models/User.js"
import {
  deleteCloudinaryAsset,
  uploadBufferToCloudinary,
} from "../utils/cloudinaryUpload.js";

export const getMyAccount = async (req, res) => {
  try {
    let account = await Account.findOne({
      user: req.user._id,
      isTest: true,
    }).select(
      "accountNumber accountName accountType accountCategory currency balanceCents earningsCents investmentEarningsBalanceAdjusted tradingStatus accountStatus isTest createdAt",
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Your account could not be found.",
      });
    }

    account = await ensureInvestmentEarningsExcludedFromBalance(account);

    return res.status(200).json({
      success: true,
      account: {
        id: account._id,
        accountNumber: account.accountNumber,
        accountName: account.accountName,
        accountType: account.accountType,
        accountCategory: account.accountCategory,
        currency: account.currency,
        balanceCents: account.balanceCents,
        balance: account.balanceCents / 100,
        earningsCents: account.earningsCents || 0,
        earnings: (account.earningsCents || 0) / 100,
        tradingStatus: account.tradingStatus || "inactive",
        accountStatus: account.accountStatus,
        isTest: account.isTest,
        createdAt: account.createdAt,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        profile: {
          phoneNumber: req.user.phoneNumber,
          houseAddress: req.user.houseAddress,
          city: req.user.city,
          state: req.user.state,
          zipCode: req.user.zipCode,
          country: req.user.country,
          nextOfKinName: req.user.nextOfKinName,
          nextOfKinRelationship: req.user.nextOfKinRelationship,
          nextOfKinPhone: req.user.nextOfKinPhone,
        },
      },
    });
  } catch (error) {
    console.error("Get account error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your account information.",
    });
  }
};
// controllers/accountController.js

const ALLOWED_PROFILE_FIELDS = [
  "email",
  "phoneNumber",
  "houseAddress",
  "city",
  "state",
  "zipCode",
  "country",
  "nextOfKinName",
  "nextOfKinRelationship",
  "nextOfKinPhone",
];

export const updateMyProfile = async (req, res) => {
  try {
    const updates = {};

    for (const field of ALLOWED_PROFILE_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    // Normalize email
    if (typeof updates.email === "string") {
      updates.email = updates.email.trim().toLowerCase();
      if (!updates.email) {
        return res.status(400).json({
          success: false,
          message: "Email cannot be empty.",
        });
      }
    }

    // Normalize strings (trim empty to undefined so mongoose defaults apply)
    for (const key of Object.keys(updates)) {
      if (typeof updates[key] === "string") {
        updates[key] = updates[key].trim();
      }
    }

    // Check email uniqueness if it's changing
    if (updates.email) {
      const existing = await User.findOne({
        email: updates.email,
        _id: { $ne: req.user._id },
      }).select("_id");

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "That email is already in use by another account.",
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true },
    ).select(
      "firstName lastName email phoneNumber houseAddress city state zipCode country nextOfKinName nextOfKinRelationship nextOfKinPhone role accountStatus profilePhotoUrl",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        houseAddress: user.houseAddress,
        city: user.city,
        state: user.state,
        zipCode: user.zipCode,
        country: user.country,
        nextOfKinName: user.nextOfKinName,
        nextOfKinRelationship: user.nextOfKinRelationship,
        nextOfKinPhone: user.nextOfKinPhone,
        role: user.role,
        accountStatus: user.accountStatus,
        profilePhotoUrl: user.profilePhotoUrl,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    // Mongoose duplicate key (email unique index)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That email is already in use by another account.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update your profile right now.",
    });
  }
};

export const updateProfilePhoto = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Choose a profile photo to upload.",
    });
  }

  let uploaded;
  try {
    uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: "profile-photos",
      resource_type: "image",
      transformation: [{ width: 800, height: 800, crop: "limit" }],
    });

    if (!uploaded?.secure_url || !uploaded?.public_id) {
      throw new Error("Cloudinary did not return the uploaded photo details.");
    }

    const user = await User.findById(req.user._id).select(
      "+profilePhotoPublicId",
    );
    if (!user) {
      await deleteCloudinaryAsset(uploaded.public_id, "image");
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const previousPublicId = user.profilePhotoPublicId;
    user.profilePhotoUrl = uploaded.secure_url;
    user.profilePhotoPublicId = uploaded.public_id;
    await user.save();

    await deleteCloudinaryAsset(previousPublicId, "image");

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully.",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profilePhotoUrl: user.profilePhotoUrl,
      },
    });
  } catch (error) {
    if (uploaded?.public_id) {
      await deleteCloudinaryAsset(uploaded.public_id, "image");
    }
    console.error("Update profile photo error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update your profile photo right now.",
    });
  }
};