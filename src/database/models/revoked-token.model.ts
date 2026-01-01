import mongoose, { HydratedDocument, Schema, Types } from "mongoose";

export interface IRevokedToken {
  jti: string;
  userId: Types.ObjectId;
  expiresAt: Date;
}

export type RevokedTokenDocument = HydratedDocument<IRevokedToken>;

const RevokedTokenSchema = new Schema<IRevokedToken>(
  {
    jti: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: true,
  }
);

const RevokedTokenModel =
  mongoose.models.RevokedToken ||
  mongoose.model<IRevokedToken>("RevokedToken", RevokedTokenSchema);

export default RevokedTokenModel;
