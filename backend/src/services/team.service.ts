import mongoose from "mongoose";
import TeamModel from "../models/team.model";
import { NotFoundException } from "../utils/appError";
import TeamMemberModel from "../models/team-members.model";
import TrainingModel from "../models/training.model";
import AttendanceModel from "../models/attendance.model";

export const createTeamService = async (userId: string, organizationId: string, body: { emoji?: string, name: string, description?: string, category?: string }) => {
    const team = new TeamModel({
        ...(body.emoji && { emoji: body.emoji }),
        name: body.name,
        description: body.description,
        category: body.category,
        organization: organizationId,
        createdBy: userId,
    });

    await team.save();

    return { team };
};

export const getTeamsInOrganizationService = async (organizationId: string, pageSize: number, page: number) => {
    // Step 1: Find all teams in the organization
    const skip = (page - 1) * pageSize;

    const teams = await TeamModel.find({ organization: organizationId })
        .skip(skip)
        .limit(pageSize)
        .populate("createdBy", "_id name profilePicture -password")
        .sort({ createdAt: -1 });

    // Step 2: Count the total number of teams
    const totalCount = await TeamModel.countDocuments({ organization: organizationId });

    const totalPages = Math.ceil(totalCount / pageSize);

    return { teams, totalCount, totalPages, skip };
};


export const getTeamByIdAndOrganizationIdService = async (teamId: string, organizationId: string) => {
    const team = await TeamModel.findOne({ _id: teamId, organization: organizationId })
        .select("_id emoji name description category")

    if (!team) {
        throw new NotFoundException("Team not found or does not belong to the specified organization");
    }

    return { team };
};

export const getTeamAnalyticsService = async (teamId: string, organizationId: string) => {
    const team = await TeamModel.findById(teamId);

    if (!team || team.organization.toString() !== organizationId.toString()) {
        throw new NotFoundException("Team not found or does not belong to the specified organization");
    }

    // Get team members count
    const teamMembersCount = await TeamMemberModel.countDocuments({ team: teamId });
    
    // Get trainings count
    const trainingsCount = await TrainingModel.countDocuments({ team: teamId });
    
    // Get attendance statistics
    const attendanceStats = await AttendanceModel.aggregate([
        {
            $match: {
                training: { $in: await TrainingModel.find({ team: teamId }).distinct('_id') }
            }
        },
        {
            $group: {
                _id: null,
                totalAttendances: { $sum: 1 },
                presentCount: { $sum: { $cond: [{ $eq: ["$isPresent", true] }, 1, 0] } },
                avgPerformance: { $avg: "$performance" },
                avgTechnicalPerformance: { $avg: "$technicalPerformance" },
                avgTacticalPerformance: { $avg: "$tacticalPerformance" },
                avgPhysicalPerformance: { $avg: "$physicalPerformance" },
                avgMentalPerformance: { $avg: "$mentalPerformance" },
                avgFitnessLevel: { $avg: "$fitnessLevel" }
            }
        }
    ]);
    
    // Get player performance rankings
    const playerPerformanceRankings = await AttendanceModel.aggregate([
        {
            $match: {
                training: { $in: await TrainingModel.find({ team: teamId }).distinct('_id') },
                isPresent: true
            }
        },
        {
            $group: {
                _id: "$player",
                avgPerformance: { $avg: "$performance" },
                avgTechnicalPerformance: { $avg: "$technicalPerformance" },
                avgTacticalPerformance: { $avg: "$tacticalPerformance" },
                avgPhysicalPerformance: { $avg: "$physicalPerformance" },
                avgMentalPerformance: { $avg: "$mentalPerformance" },
                avgFitnessLevel: { $avg: "$fitnessLevel" },
                attendanceCount: { $sum: 1 }
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "playerInfo"
            }
        },
        {
            $unwind: "$playerInfo"
        },
        {
            $project: {
                _id: 1,
                playerName: "$playerInfo.name",
                profilePicture: "$playerInfo.profilePicture",
                avgPerformance: 1,
                avgTechnicalPerformance: 1,
                avgTacticalPerformance: 1,
                avgPhysicalPerformance: 1,
                avgMentalPerformance: 1,
                avgFitnessLevel: 1,
                attendanceCount: 1
            }
        },
        {
            $sort: { avgPerformance: -1 }
        },
        {
            $limit: 10
        }
    ]);
    
    // Get recent training types distribution
    const trainingTypesDistribution = await TrainingModel.aggregate([
        {
            $match: {
                team: new mongoose.Types.ObjectId(teamId)
            }
        },
        {
            $group: {
                _id: "$trainingType",
                count: { $sum: 1 }
            }
        },
        {
            $sort: { count: -1 }
        }
    ]);
    
    // Get injury statistics
    const injuryStats = await AttendanceModel.aggregate([
        {
            $match: {
                training: { $in: await TrainingModel.find({ team: teamId }).distinct('_id') },
                injuryStatus: { $ne: "none" }
            }
        },
        {
            $group: {
                _id: "$injuryStatus",
                count: { $sum: 1 }
            }
        }
    ]);
    
    // Calculate attendance trend over time (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const attendanceTrend = await TrainingModel.aggregate([
        {
            $match: {
                team: new mongoose.Types.ObjectId(teamId),
                startDate: { $gte: sixMonthsAgo }
            }
        },
        {
            $project: {
                _id: 1,
                month: { $month: "$startDate" },
                year: { $year: "$startDate" }
            }
        },
        {
            $lookup: {
                from: "attendances",
                localField: "_id",
                foreignField: "training",
                as: "attendances"
            }
        },
        {
            $unwind: {
                path: "$attendances",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $group: {
                _id: {
                    month: "$month",
                    year: "$year"
                },
                totalAttendances: { $sum: 1 },
                presentCount: { $sum: { $cond: [{ $eq: ["$attendances.isPresent", true] }, 1, 0] } }
            }
        },
        {
            $project: {
                _id: 0,
                month: "$_id.month",
                year: "$_id.year",
                attendanceRate: {
                    $cond: [
                        { $eq: ["$totalAttendances", 0] },
                        0,
                        { $multiply: [{ $divide: ["$presentCount", "$totalAttendances"] }, 100] }
                    ]
                }
            }
        },
        {
            $sort: {
                year: 1,
                month: 1
            }
        }
    ]);
    
    const analytics = {
        teamMembersCount,
        trainingsCount,
        attendanceRate: attendanceStats.length > 0 ? 
            (attendanceStats[0].presentCount / attendanceStats[0].totalAttendances) * 100 : 0,
        totalAttendances: attendanceStats.length > 0 ? attendanceStats[0].totalAttendances : 0,
        presentCount: attendanceStats.length > 0 ? attendanceStats[0].presentCount : 0,
        performanceMetrics: attendanceStats.length > 0 ? {
            overall: attendanceStats[0].avgPerformance || 0,
            technical: attendanceStats[0].avgTechnicalPerformance || 0,
            tactical: attendanceStats[0].avgTacticalPerformance || 0,
            physical: attendanceStats[0].avgPhysicalPerformance || 0,
            mental: attendanceStats[0].avgMentalPerformance || 0,
            fitness: attendanceStats[0].avgFitnessLevel || 0
        } : {
            overall: 0,
            technical: 0,
            tactical: 0,
            physical: 0,
            mental: 0,
            fitness: 0
        },
        topPerformers: playerPerformanceRankings,
        trainingTypesDistribution,
        injuryStatistics: injuryStats,
        attendanceTrend
    };

    return { analytics };
};

export const updateTeamService = async (organizationId: string, teamId: string, body: { emoji?: string; name?: string; description?: string; category?: string }) => {
    const { name, emoji, description, category } = body;

    const team = await TeamModel.findOne({
        _id: teamId,
        organization: organizationId,
    });

    if (!team) {
        throw new NotFoundException(
            "Team not found or does not belong to the specified organization"
        );
    }

    if (emoji !== undefined) team.emoji = emoji;
    if (name !== undefined) team.name = name;
    if (description !== undefined) team.description = description;

    await team.save();

    return { team };
};

export const deleteTeamService = async (organizationId: string, teamId: string) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
        const team = await TeamModel.findOne({
            _id: teamId,
            organization: organizationId,
        }).session(session);

        if (!team) {
            throw new NotFoundException(
                "Team not found or does not belong to the specified organization"
            );
        }

        // Delete all team members
        await TeamMemberModel.deleteMany({ team: team._id }, { session });
        
        // Get all trainings for this team
        const trainings = await TrainingModel.find({ team: team._id }).session(session);
        const trainingIds = trainings.map(training => training._id);
        
        // Delete all attendances for these trainings
        await AttendanceModel.deleteMany({ training: { $in: trainingIds } }, { session });
        
        // Delete all trainings
        await TrainingModel.deleteMany({ team: team._id }, { session });
        
        // Delete the team
        await team.deleteOne({ session });
        
        await session.commitTransaction();
        await session.endSession();
        
        return team;
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};
