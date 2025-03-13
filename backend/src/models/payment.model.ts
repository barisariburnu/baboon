import mongoose, { Document, Schema } from "mongoose";

export interface PaymentDocument extends Document {
    organization: mongoose.Types.ObjectId;
    subscription: mongoose.Types.ObjectId;
    amount: number;
    currency: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    paymentMethod: string;
    paymentDate: Date;
    transactionId: string;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const paymentSchema = new Schema<PaymentDocument>({
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, default: "TRY" },
    status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], required: true, default: 'pending' },
    paymentMethod: { type: String, required: true },
    paymentDate: { type: Date, required: true, default: Date.now },
    transactionId: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const PaymentModel = mongoose.model<PaymentDocument>("Payment", paymentSchema);
export default PaymentModel;
