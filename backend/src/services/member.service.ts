import { ErrorCodeEnum } from "../enums/error-code.enum";
import { Roles } from "../enums/role.enum";
import MemberModel from "../models/member.model";
import RoleModel from "../models/roles-permission.model";
import OrganizationModel from "../models/organization.model";
import TeamModel from "../models/team.model";
import TeamMemberModel from "../models/team-members.model";
import { NotFoundException, UnauthorizedException } from "../utils/appError";

export const getMemberRoleInOrganization = async (userId: string, organizationId: string) => {
    const organization = await OrganizationModel.findById(organizationId);
    if (!organization) {
        throw new NotFoundException("Organization not found");
    }

    const member = await MemberModel
        .findOne({ userId: userId, organizationId: organizationId })
        .populate("role");

    if (!member) {
        throw new UnauthorizedException("You are not a member of this organization", ErrorCodeEnum.ACCESS_UNAUTHORIZED);
    }

    const roleDoc = member.role as any;
    const roleName = roleDoc?.name;

    return {
        role: roleName,
    }
}

export const getMemberRoleInTeam = async (userId: string, teamId: string) => {
    const team = await TeamModel.findById(teamId);
    if (!team) {
        throw new NotFoundException("Team not found");
    }

    const teamMember = await TeamMemberModel
        .findOne({ userId: userId, team: teamId })
        .populate("role");

    if (!teamMember) {
        throw new UnauthorizedException("You are not a member of this team", ErrorCodeEnum.ACCESS_UNAUTHORIZED);
    }

    const roleDoc = teamMember.role as any;
    const roleName = roleDoc?.name;

    return {
        role: roleName,
    }
}

export const joinOrganizationByInvite = async (userId: string, inviteCode: string) => {
    // Find organization by invite code
    const organization = await OrganizationModel.findOne({ inviteCode }).exec();
    if (!organization) {
        throw new NotFoundException("Invalid invite code or organization not found");
    }

    // Check if user is already a member of the organization
    const existingMember = await MemberModel.findOne({ userId: userId, organizationId: organization._id }).exec();
    if (existingMember) {
        throw new UnauthorizedException("You are already a member of this organization", ErrorCodeEnum.ACCESS_UNAUTHORIZED);
    }

    // Find member role
    const role = await RoleModel.findOne({ name: Roles.MANAGER }).exec();
    if (!role) {
        throw new NotFoundException("Role not found");
    }

    // Add user to organization as a member
    const newMember = new MemberModel({
        userId,
        organizationId: organization._id,
        role: role._id,
    });
    await newMember.save();

    return {
        organizationId: organization._id,
        role: role.name,
    }
}

export const joinTeam = async (userId: string, teamId: string, roleId: string) => {
    // Find team
    const team = await TeamModel.findById(teamId);
    if (!team) {
        throw new NotFoundException("Team not found");
    }

    // Check if user is already a member of the team
    const existingTeamMember = await TeamMemberModel.findOne({ userId: userId, team: teamId }).exec();
    if (existingTeamMember) {
        throw new UnauthorizedException("You are already a member of this team", ErrorCodeEnum.ACCESS_UNAUTHORIZED);
    }

    // Check if user is a member of the organization
    const organizationMember = await MemberModel.findOne({ userId: userId, organizationId: team.organization }).exec();
    if (!organizationMember) {
        throw new UnauthorizedException("You must be a member of the organization to join a team", ErrorCodeEnum.ACCESS_UNAUTHORIZED);
    }

    // Find role
    const role = await RoleModel.findById(roleId).exec();
    if (!role) {
        throw new NotFoundException("Role not found");
    }

    // Add user to team
    const newTeamMember = new TeamMemberModel({
        userId,
        team: teamId,
        organizationId: team.organization,
        role: role._id,
    });
    await newTeamMember.save();

    return {
        teamId: team._id,
        role: role.name,
    }
}
