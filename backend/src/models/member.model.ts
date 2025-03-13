import mongoose, { Document, Schema } from "mongoose";

export interface MemberDocument extends Document {
    userId: mongoose.Types.ObjectId;
    organizationId: mongoose.Types.ObjectId;
    role: mongoose.Types.ObjectId;
    joinedAt: Date;
}

const memberSchema = new Schema<MemberDocument>({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
    joinedAt: { type: Date, required: true, default: Date.now },
}, { timestamps: true });

// Aynı kullanıcı, aynı organizasyon seviyesinde birden fazla role sahip olamamalı
memberSchema.index({ userId: 1, organizationId: 1, role: 1 }, { unique: true });

// Bu model organizasyon seviyesindeki üyelikleri temsil eder
// Kullanıcılar organizasyona üye olurlar ve organizasyon seviyesinde bir role sahip olurlar
const MemberModel = mongoose.model<MemberDocument>("Member", memberSchema);
export default MemberModel;
