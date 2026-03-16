// 快速入门内容
export const QUICK_START_CONTENT = [
  {
    id: 'apply-housing',
    title: '如何申请住房',
    steps: [
      '点击底部导航"业务系统"',
      '选择"申请管理"',
      '点击"新增申请"按钮',
      '填写申请信息并提交',
      '等待管理员审核',
    ],
  },
  {
    id: 'view-rooms',
    title: '如何查看房源',
    steps: [
      '点击底部导航"首页"',
      '在可视化区域查看房源分布',
      '点击房间查看详细信息',
      '使用右上角切换视图模式',
    ],
  },
  {
    id: 'submit-repair',
    title: '如何提交报修',
    steps: [
      '点击底部导航"业务系统"',
      '选择"报修管理"',
      '点击"新增报修"',
      '填写报修信息并描述问题',
      '等待维修人员处理',
    ],
  },
  {
    id: 'view-assets',
    title: '如何查看资产',
    steps: [
      '点击底部导航"首页"',
      '在可视化区域查看房间',
      '点击房间查看详情',
      '查看房间内资产列表',
    ],
  },
];

// 常见问题内容
export const FAQ_CONTENT = [
  {
    id: 'update-profile',
    question: '如何修改个人信息？',
    answer: '点击用户中心（右下角）→ 选择"个人中心" → 点击"编辑"按钮 → 修改信息后保存',
  },
  {
    id: 'forgot-password',
    question: '忘记密码怎么办？',
    answer: '请联系系统管理员重置密码，管理员可以在"系统设置"→"用户管理"中重置您的密码',
  },
  {
    id: 'check-application',
    question: '如何查看我的住房申请状态？',
    answer: '点击用户中心 → 选择"我的申请" → 查看申请列表和审核状态',
  },
  {
    id: 'housing-eligibility',
    question: '谁可以申请住房？',
    answer: '所有在职教职工和学生均可申请。教职工可申请周转房或福利房，学生可申请学生宿舍',
  },
  {
    id: 'contract-renewal',
    question: '合同到期如何续签？',
    answer: '合同到期前 60 天系统会发送提醒。点击"业务系统"→"合同管理"→ 找到到期合同 → 点击"续签"',
  },
  {
    id: 'repair-status',
    question: '如何查看报修进度？',
    answer: '点击"业务系统"→"报修管理"→ 查看报修列表，状态包括：待处理、已分配、处理中、已完成',
  },
];

// 使用说明内容
export const USAGE_GUIDE_CONTENT = [
  {
    module: '房源可视化',
    description: '支持三种视图模式：SVG 户型图、离线地图、高德地图。点击右上角切换按钮切换视图',
    features: [
      '点击查看房间详情',
      '支持缩放和平移',
      '显示房间状态（空闲/占用）',
      '支持导入 SVG/GeoJSON/DXF 格式',
    ],
  },
  {
    module: '资产管理',
    description: '支持导入和管理房间内的资产设备',
    features: [
      '支持 SVG/GeoJSON/DXF 格式导入',
      '资产分类管理（家具/电器/设备/其他）',
      '资产状态跟踪（正常/损坏/维护中/已报废）',
      '支持资产搜索和筛选',
    ],
  },
  {
    module: '统计报表',
    description: '查看房源使用情况和统计数据',
    features: [
      '房源利用率统计',
      '收入报表',
      '合同报表',
      '报修报表',
    ],
  },
  {
    module: '权限管理',
    description: '管理员可以配置用户角色和权限',
    features: [
      '角色管理（管理员/编辑/普通用户）',
      '权限点配置',
      '数据范围控制（全部/校区/楼栋）',
    ],
  },
];

// 联系方式内容
export const CONTACT_CONTENT = {
  technicalSupport: {
    email: 'technical@example.com',
    phone: '010-xxxx-xxxx',
    hours: '工作日 9:00-18:00',
    responseTime: '24 小时内回复',
  },
  housingOffice: {
    email: 'housing@example.com',
    phone: '010-xxxx-xxxx',
    hours: '工作日 8:30-17:30',
    location: '行政楼 101 室',
  },
};

// 搜索索引（用于前端搜索）
export const SEARCH_INDEX = [
  ...QUICK_START_CONTENT.map(item => ({
    id: item.id,
    type: 'quickstart' as const,
    title: item.title,
    content: item.steps.join(' '),
  })),
  ...FAQ_CONTENT.map(item => ({
    id: item.id,
    type: 'faq' as const,
    title: item.question,
    content: `${item.question} ${item.answer}`,
  })),
  ...USAGE_GUIDE_CONTENT.map(item => ({
    id: item.module,
    type: 'guide' as const,
    title: item.module,
    content: `${item.description} ${item.features.join(' ')}`,
  })),
];
