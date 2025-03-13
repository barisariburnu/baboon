import mongoose, { Document, Schema } from "mongoose";

export interface TrainingDocument extends Document {
    team: mongoose.Types.ObjectId;
    title: string;
    description?: string;
    startDate: Date;
    endDate: Date;
    location?: string;
    trainingType: string;
    intensity?: 'low' | 'medium' | 'high';
    focus?: string[];
    objectives?: string[];
    notes?: string;
    equipment?: string[];
    weatherConditions?: string;
    maxAttendees?: number;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const trainingSchema = new Schema<TrainingDocument>({
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: false, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    location: { type: String, required: false, trim: true },
    trainingType: { type: String, required: true, trim: true },
    intensity: { 
        type: String, 
        required: false, 
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    focus: [{ type: String, required: false }],
    objectives: [{ type: String, required: false }],
    notes: { type: String, required: false, trim: true },
    equipment: [{ type: String, required: false }],
    weatherConditions: { type: String, required: false, trim: true },
    maxAttendees: { type: Number, required: false, min: 1 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const TrainingModel = mongoose.model<TrainingDocument>("Training", trainingSchema);
export default TrainingModel;
