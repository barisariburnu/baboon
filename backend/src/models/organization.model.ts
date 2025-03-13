import mongoose, { Document, Schema } from "mongoose";
import { generateInviteCode } from "../utils/uuid";

export interface OrganizationDocument extends Document {
    name: string;
    description: string;
    owner: mongoose.Types.ObjectId;
    inviteCode: string;
    logo?: string;
    address?: string;
    contactInfo?: string;
    settings?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

const organizationSchema = new Schema<OrganizationDocument>({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    inviteCode: { type: String, required: true, unique: true, default: generateInviteCode },
    logo: { type: String, required: false },
    address: { type: String, required: false },
    contactInfo: { type: String, required: false },
    settings: { type: Object, required: false, default: {} },
}, { timestamps: true });

organizationSchema.methods.resetInviteCode = function () {
    this.inviteCode = generateInviteCode();
};

const OrganizationModel = mongoose.model<OrganizationDocument>("Organization", organizationSchema);
export default OrganizationModel;
