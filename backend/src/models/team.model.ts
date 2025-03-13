import mongoose, { Document, Schema } from "mongoose";

export interface TeamDocument extends Document {
    name: string;
    description: string | null; // Optional description for the project
    emoji: string;
    organization: mongoose.Types.ObjectId;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const teamSchema = new Schema<TeamDocument>({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: false, trim: true },
    emoji: { type: String, required: true, trim: true, default: "🚀" },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const TeamModel = mongoose.model<TeamDocument>("Team", teamSchema);
export default TeamModel;
