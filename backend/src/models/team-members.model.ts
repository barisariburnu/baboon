import mongoose, { Document, Schema } from "mongoose";

export interface TeamMemberDocument extends Document {
    userId: mongoose.Types.ObjectId;
    organizationId: mongoose.Types.ObjectId;
    teamId: mongoose.Types.ObjectId;
    role: mongoose.Types.ObjectId;
    joinedAt: Date;
}

const teamMemberSchema = new Schema<TeamMemberDocument>({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
    joinedAt: { type: Date, required: true, default: Date.now },
}, { timestamps: true });

// Aynı kullanıcı, aynı takımda birden fazla role sahip olamamalı
teamMemberSchema.index({ userId: 1, teamId: 1, organizationId: 1, role: 1 }, { unique: true });

// Bu model takım seviyesindeki üyelikleri temsil eder
// Kullanıcılar takımlara üye olurlar ve takım seviyesinde bir role sahip olurlar
// Takım seviyesindeki roller, organizasyon seviyesindeki rollerden bağımsızdır
// Örneğin, bir kullanıcı organizasyonda MANAGER rolüne sahip olabilirken, 
// belirli bir takımda COACH rolüne sahip olabilir
const TeamMemberModel = mongoose.model<TeamMemberDocument>("TeamMember", teamMemberSchema);
export default TeamMemberModel;