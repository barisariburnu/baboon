import mongoose, { Document, Schema } from "mongoose";

export interface SubscriptionDocument extends Document {
    organization: mongoose.Types.ObjectId;
    package: 'bronze' | 'silver' | 'gold';
    features: string[];
    teamLimit: number;
    playerLimit: number;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    autoRenew: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const subscriptionSchema = new Schema<SubscriptionDocument>({
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
    package: { type: String, enum: ['bronze', 'silver', 'gold'], required: true },
    features: [{ type: String, required: true }],
    teamLimit: { type: Number, required: true },
    playerLimit: { type: Number, required: true },
    startDate: { type: Date, required: true, default: Date.now },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, required: true, default: true },
    autoRenew: { type: Boolean, required: true, default: false },
}, { timestamps: true });

const SubscriptionModel = mongoose.model<SubscriptionDocument>("Subscription", subscriptionSchema);
export default SubscriptionModel;
