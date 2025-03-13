import mongoose, { Document, Schema } from "mongoose";

export interface AttendanceDocument extends Document {
    training: mongoose.Types.ObjectId;
    player: mongoose.Types.ObjectId;
    isPresent: boolean;
    reason?: string;
    performance?: number;
    technicalPerformance?: number;
    tacticalPerformance?: number;
    physicalPerformance?: number;
    mentalPerformance?: number;
    injuryStatus?: 'none' | 'minor' | 'moderate' | 'severe';
    fitnessLevel?: number;
    notes?: string;
    recordedBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const attendanceSchema = new Schema<AttendanceDocument>({
    training: { type: mongoose.Schema.Types.ObjectId, ref: "Training", required: true },
    player: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isPresent: { type: Boolean, required: true, default: false },
    reason: { type: String, required: false, trim: true },
    performance: { type: Number, required: false, min: 1, max: 10 },
    technicalPerformance: { type: Number, required: false, min: 1, max: 10 },
    tacticalPerformance: { type: Number, required: false, min: 1, max: 10 },
    physicalPerformance: { type: Number, required: false, min: 1, max: 10 },
    mentalPerformance: { type: Number, required: false, min: 1, max: 10 },
    injuryStatus: { 
        type: String, 
        required: false, 
        enum: ['none', 'minor', 'moderate', 'severe'],
        default: 'none'
    },
    fitnessLevel: { type: Number, required: false, min: 1, max: 10 },
    notes: { type: String, required: false, trim: true },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

// Oyuncu katılım durumunun indekslenmesi
attendanceSchema.index({ training: 1, player: 1 }, { unique: true });

const AttendanceModel = mongoose.model<AttendanceDocument>("Attendance", attendanceSchema);
export default AttendanceModel;
