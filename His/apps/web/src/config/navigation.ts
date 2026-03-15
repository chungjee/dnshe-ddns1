// 导航菜单配置
export interface MenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  children?: MenuItem[];
  roles?: string[]; // 允许的角色代码
}

// 角色定义
export const ROLES = {
  GUEST: 'guest',      // 游客
  USER: 'user',        // 普通用户
  EDITOR: 'editor',    // 编辑
  ADMIN: 'admin',      // 管理员
};

// 主菜单配置
export const mainMenuItems: MenuItem[] = [
  { key: '/', label: '首页' },
  { key: '/campuses', label: '校区管理', roles: [ROLES.ADMIN, ROLES.EDITOR] },
  { key: '/buildings', label: '楼栋管理', roles: [ROLES.ADMIN, ROLES.EDITOR] },
  { key: '/floors', label: '楼层管理', roles: [ROLES.ADMIN, ROLES.EDITOR] },
  { key: '/rooms', label: '房间管理', roles: [ROLES.ADMIN, ROLES.EDITOR] },
  {
    key: '/housing',
    label: '房屋管理',
    roles: [ROLES.ADMIN, ROLES.EDITOR],
    children: [
      { key: '/staff-housing', label: '教职工住房' },
      { key: '/dormitory', label: '学生宿舍' },
      { key: '/offices', label: '办公用房' },
      { key: '/commercial', label: '商业用房' },
    ],
  },
  {
    key: '/business',
    label: '业务管理',
    children: [
      { key: '/applications', label: '申请管理' },
      { key: '/contracts', label: '合同管理' },
      { key: '/repairs', label: '报修管理' },
    ],
  },
  { key: '/reports', label: '统计报表' },
  { key: '/visualization', label: '房源可视化' },
  { key: '/assets', label: '资产管理', roles: [ROLES.ADMIN, ROLES.EDITOR] },
];

// 管理员专属菜单
export const adminMenuItems: MenuItem[] = [
  { key: '/admin', label: '系统管理', roles: [ROLES.ADMIN] },
  {
    key: '/admin/users',
    label: '管理员管理',
    roles: [ROLES.ADMIN],
    children: [
      { key: '/admin/users', label: '用户管理' },
      { key: '/admin/roles', label: '角色管理' },
      { key: '/admin/permissions', label: '权限管理' },
    ],
  },
  {
    key: '/admin/settings',
    label: '系统设置',
    roles: [ROLES.ADMIN],
    children: [
      { key: '/admin/settings', label: '基础配置' },
      { key: '/admin/tasks', label: '定时任务' },
      { key: '/admin/monitoring', label: '系统监控' },
    ],
  },
];

// 用户中心菜单
export const userMenuItems: MenuItem[] = [
  { key: '/profile', label: '个人中心' },
  { key: '/my-housing', label: '我的住房' },
  { key: '/my-applications', label: '我的申请' },
];

// 角色标签配置
export const roleLabels: Record<string, { text: string; color: string }> = {
  [ROLES.ADMIN]: { text: '管理员', color: 'red' },
  [ROLES.EDITOR]: { text: '编辑', color: 'blue' },
  [ROLES.USER]: { text: '用户', color: 'default' },
  [ROLES.GUEST]: { text: '游客', color: 'gray' },
};
