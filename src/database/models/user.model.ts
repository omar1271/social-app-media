import mongoose, { Schema, Types, HydratedDocument } from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";

export enum GenderEnum {
  MALE = "male",
  FEMALE = "female",
}

export enum RoleEnum {
  USER = "user",
  ADMIN = "admin",
}

export interface IUser {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  gender: GenderEnum;
  email: string;
  password: string;
  role: RoleEnum;
  birthDate: Date;
  phone?: string;
  address?: string;
  profilePicture?: string;
  profilePicturePublicId?: string;
  confirmEmail?: Date;
  friends?: Types.ObjectId[];
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;
  restoredAt?: Date;
  restoredBy?: Types.ObjectId;
}

export type UserDocument = HydratedDocument<IUser>;

export type CreateUser = Omit<
  IUser,
  | "_id"
  | "confirmEmail"
  | "deletedAt"
  | "deletedBy"
  | "restoredAt"
  | "restoredBy"
> & {
  phone?: string | undefined;
  address?: string | undefined;
};

export type UpdateUser = Partial<CreateUser>;

const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString("hex");

function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(ENCRYPTION_KEY.slice(0, 64), "hex"),
    iv
  );
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

function decrypt(text: string): string {
  const parts = text.split(":");
  const iv = Buffer.from(parts.shift()!, "hex");
  const encryptedText = parts.join(":");
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    Buffer.from(ENCRYPTION_KEY.slice(0, 64), "hex"),
    iv
  );
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 50,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 50,
    },
    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      required: true,
    },
    birthDate: {
      type: Date,
      required: true,
      validate: {
        validator: (value: Date) => {
          const age = new Date().getFullYear() - new Date(value).getFullYear();
          return age >= 13 && age <= 120;
        },
        message: "Age must be between 13 and 120 years",
      },
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      required: true,
      default: RoleEnum.USER,
    },
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      minlength: 10,
      maxlength: 200,
    },
    confirmEmail: Date,
    profilePicture: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    profilePicturePublicId: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    friends: [{ type: Types.ObjectId, ref: "User" }],
    deletedAt: Date,
    deletedBy: { type: Types.ObjectId, ref: "User" },
    restoredAt: Date,
    restoredBy: { type: Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  if (this.password && this.password.startsWith("$2")) return;
  this.password = await hashPassword(this.password);
});

userSchema.pre("findOneAndUpdate", async function () {
  const update = this.getUpdate() as any;
  if (update.password && !update.password.startsWith("$2")) {
    update.password = await hashPassword(update.password);
  }
});

userSchema.pre("save", function () {
  if (!this.isModified("phone") || !this.phone) return;
  const isPlainPhone = /^[\d\s+()-]+$/.test(this.phone);
  if (!isPlainPhone) return;
  this.phone = encrypt(this.phone);
});

userSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() as any;
  if (update.phone) {
    const isPlainPhone = /^[\d\s+()-]+$/.test(update.phone);
    if (isPlainPhone) {
      update.phone = encrypt(update.phone);
    }
  }
});

userSchema.post(["find", "findOne"], function (docs: any) {
  const decryptPhone = (doc: any) => {
    if (doc?.phone && !/^[\d\s+()-]+$/.test(doc.phone)) {
      try {
        doc.phone = decrypt(doc.phone);
      } catch {}
    }
  };

  if (Array.isArray(docs)) {
    docs.forEach(decryptPhone);
  } else {
    decryptPhone(docs);
  }
});

const UserModel =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export default UserModel;
