import OrganizationModel from "../models/organization.model";
import UserModel from "../models/user.model";
import { NotFoundException, UnauthorizedException } from "../utils/appError";
import RoleModel from "../models/roles-permission.model";
import { Roles } from "../enums/role.enum";
import MemberModel from "../models/member.model";
import mongoose from "mongoose";
import TeamModel from "../models/team.model";
import TeamMemberModel from "../models/team-members.model";
import TrainingModel from "../models/training.model";
import AttendanceModel from "../models/attendance.model";

//********************************
// CREATE ORGANIZATION SERVICE
//********************************
export const createOrganizationService = async (
  userId: string,
  body: {
    name: string;
    description?: string | undefined;
    logo?: string | undefined;
    address?: string | undefined;
    contactInfo?: string | undefined;
  }
) => {
  const { name, description, logo, address, contactInfo } = body;

  const user = await UserModel.findById(userId);

  if (!user) {
    throw new NotFoundException("User not found");
  }

  const ownerRole = await RoleModel.findOne({ name: Roles.OWNER });

  if (!ownerRole) {
    throw new NotFoundException("Owner role not found");
  }

  const organization = new OrganizationModel({
    name: name,
    description: description,
    logo: logo,
    address: address,
    contactInfo: contactInfo,
    owner: user._id,
  });

  await organization.save();

  const member = new MemberModel({
    userId: user._id,
    organizationId: organization._id,
    role: ownerRole._id,
    joinedAt: new Date(),
  });

  await member.save();

  user.currentOrganization = organization._id as mongoose.Types.ObjectId;
  await user.save();

  return {
    organization,
  };
};

//********************************
// GET ORGANIZATIONS USER IS A MEMBER
//********************************
export const getAllOrganizationsUserIsMemberService = async (
  userId: string
) => {
  const memberships = await MemberModel.find({ userId: userId })
    .populate("organizationId")
    .select("-password")
    .exec();

  // Extract organizations from memberships
  const organizations = memberships.map(
    (membership) => membership.organizationId
  );

  return {
    organizations,
  };
};

//********************************
// GET ORGANIZATION BY ID
//********************************
export const getOrganizationByIdService = async (organizationId: string) => {
  const organization = await OrganizationModel.findById(organizationId);

  if (!organization) {
    throw new NotFoundException("Organization not found");
  }

  const members = await MemberModel.find({ organizationId }).populate("role");

  const organizationWithMembers = {
    ...organization.toObject(),
    members,
  };

  return {
    organization: organizationWithMembers,
  };
};

//********************************
// GET ALL MEMBERS IN ORGANIZATION
//********************************
export const getOrganizationMembersService = async (organizationId: string) => {
  // Fetch all members in the organization
  const members = await MemberModel.find({ organizationId })
    .populate("userId", "name email profilePicture -password")
    .populate("role", "name");

  const roles = await RoleModel.find({}, { name: 1, _id: 1 })
    .select("-permissions")
    .lean();

  return {
    members,
    roles,
  };
};

//********************************
// GET ORGANIZATION ANALYTICS
//********************************
export const getOrganizationAnalyticsService = async (
  organizationId: string
) => {
  // Fetch organization analytics
  const totalTeams = await TeamModel.countDocuments({
    organization: organizationId,
  });

  const totalMembers = await MemberModel.countDocuments({ organizationId });

  const totalTrainings = await TrainingModel.countDocuments({
    team: {
      $in: await TeamModel.find({ organization: organizationId }).select("_id"),
    },
  });

  const analytics = {
    totalTeams,
    totalMembers,
    totalTrainings,
  };

  return {
    analytics,
  };
};

export const changeMemberRoleService = async (
  organizationId: string,
  memberId: string,
  roleId: string
) => {
  const organization = await OrganizationModel.findById(organizationId);
  if (!organization) {
    throw new NotFoundException("Organization not found");
  }

  const role = await RoleModel.findById(roleId);
  if (!role) {
    throw new NotFoundException("Role not found");
  }

  const member = await MemberModel.findOne({
    userId: memberId,
    organizationId: organizationId,
  });
  if (!member) {
    throw new NotFoundException("Member not found in organization");
  }

  // Role document'in _id'sini mongoose.Types.ObjectId olarak kullanıyoruz
  member.role = role._id as unknown as mongoose.Types.ObjectId;
  await member.save();

  return {
    member,
  };
};

export const updateOrganizationByIdService = async (
  organizationId: string,
  name: string,
  description?: string
) => {
  const organization = await OrganizationModel.findById(organizationId);
  if (!organization) {
    throw new NotFoundException("Organization not found");
  }

  // Update organization name and description
  organization.name = name || organization.name;
  organization.description = description || organization.description;
  await organization.save();

  return {
    organization,
  };
};

export const deleteOrganizationByIdService = async (
  organizationId: string,
  userId: string
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const organization = await OrganizationModel.findById(organizationId);
    if (!organization) {
      throw new NotFoundException("Organization not found");
    }

    // Check if user is owner of organization
    if (organization.owner.toString() !== userId) {
      throw new UnauthorizedException(
        "You are not authorized to delete this organization"
      );
    }

    const user = await UserModel.findById(userId).session(session);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Get all teams in the organization
    const teams = await TeamModel.find({
      organization: organization._id,
    }).session(session);
    const teamIds = teams.map((team) => team._id);

    // Delete all team members
    await TeamMemberModel.deleteMany(
      { organizationId: organization._id },
      { session }
    );

    // Delete all trainings and attendances
    for (const teamId of teamIds) {
      const trainings = await TrainingModel.find({ team: teamId }).session(
        session
      );
      const trainingIds = trainings.map((training) => training._id);

      await AttendanceModel.deleteMany(
        { training: { $in: trainingIds } },
        { session }
      );
      await TrainingModel.deleteMany({ team: teamId }, { session });
    }

    // Delete all teams
    await TeamModel.deleteMany({ organization: organization._id }, { session });

    // Delete all members
    await MemberModel.deleteMany(
      { organizationId: organization._id },
      { session }
    );

    // Update the user's current organization if it matches the organization to be deleted
    if (user?.currentOrganization?.equals(organizationId)) {
      const memberOrganization = await MemberModel.findOne({
        userId: userId,
      }).session(session);

      // Update the user's current organization
      user.currentOrganization = memberOrganization
        ? memberOrganization.organizationId
        : null;
      await user.save({ session });
    }

    await organization.deleteOne({ session });
    await session.commitTransaction();
    await session.endSession();

    return {
      currentOrganization: user.currentOrganization,
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};
