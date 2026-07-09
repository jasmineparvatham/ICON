const PERMISSIONS = {
  MANAGE_MEMBERS: 'MANAGE_MEMBERS',
  EDIT_PROJECT: 'EDIT_PROJECT',
  DELETE_PROJECT: 'DELETE_PROJECT',
  DELETE_RESOURCES: 'DELETE_RESOURCES',
  MANAGE_TASKS: 'MANAGE_TASKS',
  CREATE_TASK: 'CREATE_TASK',
  UPDATE_ASSIGNED_TASKS: 'UPDATE_ASSIGNED_TASKS',
  MANAGE_DOCUMENTATION: 'MANAGE_DOCUMENTATION',
  EDIT_DOCUMENT: 'EDIT_DOCUMENT',
  EDIT_FILES: 'EDIT_FILES',
  EDIT_TABLES: 'EDIT_TABLES',
  COMMENT: 'COMMENT',
  CHAT: 'CHAT',
  READ_ONLY: 'READ_ONLY'
};

const ROLE_PERMISSIONS = {
  Owner: Object.values(PERMISSIONS),
  Admin: [
    PERMISSIONS.MANAGE_MEMBERS,
    PERMISSIONS.EDIT_PROJECT,
    PERMISSIONS.DELETE_RESOURCES,
    PERMISSIONS.MANAGE_TASKS,
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.UPDATE_ASSIGNED_TASKS,
    PERMISSIONS.MANAGE_DOCUMENTATION,
    PERMISSIONS.EDIT_DOCUMENT,
    PERMISSIONS.EDIT_FILES,
    PERMISSIONS.EDIT_TABLES,
    PERMISSIONS.COMMENT,
    PERMISSIONS.CHAT,
    PERMISSIONS.READ_ONLY
  ],
  Lead: [
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.UPDATE_ASSIGNED_TASKS,
    PERMISSIONS.MANAGE_DOCUMENTATION,
    PERMISSIONS.EDIT_DOCUMENT,
    PERMISSIONS.EDIT_FILES,
    PERMISSIONS.EDIT_TABLES,
    PERMISSIONS.COMMENT,
    PERMISSIONS.CHAT,
    PERMISSIONS.READ_ONLY
  ],
  Editor: [
    PERMISSIONS.EDIT_DOCUMENT,
    PERMISSIONS.EDIT_FILES,
    PERMISSIONS.EDIT_TABLES,
    PERMISSIONS.UPDATE_ASSIGNED_TASKS,
    PERMISSIONS.COMMENT,
    PERMISSIONS.CHAT,
    PERMISSIONS.READ_ONLY
  ],
  Member: [
    PERMISSIONS.UPDATE_ASSIGNED_TASKS,
    PERMISSIONS.COMMENT,
    PERMISSIONS.CHAT,
    PERMISSIONS.READ_ONLY
  ],
  Viewer: [
    PERMISSIONS.READ_ONLY
  ]
};

const hasPermission = (user, project, permission) => {
  if (!user || !project) return false;
  
  // Is Creator/Owner
  if (project.creator?._id?.toString() === user._id.toString() || project.creator?.toString() === user._id.toString()) {
    return true;
  }

  // Find user in members array
  const member = project.members?.find(m => 
    (m.user?._id?.toString() === user._id.toString()) || 
    (m.user?.toString() === user._id.toString())
  );
  
  if (!member) return false;

  // Check explicit override permissions if available
  if (member.permissions && member.permissions.includes(permission)) {
    return true;
  }

  // Check role-based permissions
  const rolePerms = ROLE_PERMISSIONS[member.role] || [];
  return rolePerms.includes(permission);
};

const canAccessChannel = (user, project, channel) => {
  if (!user || !project || !channel) return false;
  
  // Project membership verification
  const member = project.members?.find(m => 
    (m.user?._id?.toString() === user._id.toString()) || 
    (m.user?.toString() === user._id.toString())
  );
  
  // Is Creator/Owner of project
  const isOwner = project.creator?._id?.toString() === user._id.toString() || project.creator?.toString() === user._id.toString();
  
  if (!member && !isOwner) return false;
  
  const userRole = isOwner ? 'Owner' : member.role;

  // Channel allowedRoles check
  if (!channel.allowedRoles || channel.allowedRoles.length === 0) return true; // If empty, assume open to all project members
  
  return channel.allowedRoles.includes(userRole);
};

const canSendInChannel = (user, project, channel) => {
  if (!user || !project || !channel) return false;
  
  // Project membership verification
  const member = project.members?.find(m => 
    (m.user?._id?.toString() === user._id.toString()) || 
    (m.user?.toString() === user._id.toString())
  );
  
  const isOwner = project.creator?._id?.toString() === user._id.toString() || project.creator?.toString() === user._id.toString();
  
  if (!member && !isOwner) return false;
  
  const userRole = isOwner ? 'Owner' : member.role;

  // Owner and Admin always have send permissions according to project RBAC
  if (['Owner', 'Admin'].includes(userRole)) {
    return true;
  }

  // Channel canSendRoles check
  if (!channel.canSendRoles || channel.canSendRoles.length === 0) return true;
  
  return channel.canSendRoles.includes(userRole);
};

module.exports = {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  hasPermission,
  canAccessChannel,
  canSendInChannel
};
