// SSO 调试脚本 - 在浏览器控制台运行
(function() {
  console.log('=== SSO 调试信息 ===\n');
  
  // 1. 检查 SYNOSSO SDK
  console.log('1. SYNOSSO SDK 状态:', window.SYNOSSO ? '✓ 已加载' : '✗ 未加载');
  
  // 2. 检查环境变量
  console.log('2. 环境变量检查:');
  console.log('   注意：Vite 环境变量在构建时注入，运行时无法直接访问');
  
  // 3. 检查当前 URL
  console.log('3. 当前 URL:', window.location.href);
  console.log('   Hash:', window.location.hash);
  console.log('   Search:', window.location.search);
  
  // 4. 检查 URL 参数
  if (window.location.hash && window.location.hash.includes('access_token=')) {
    const params = new URLSearchParams(window.location.hash.substring(1));
    console.log('4. ✓ 发现 access_token:', params.get('access_token')?.substring(0, 20) + '...');
  } else {
    console.log('4. 未发现 access_token');
  }
  
  // 5. 测试 SDK 初始化
  console.log('5. SYNOSSO SDK 方法:');
  if (window.SYNOSSO) {
    console.log('   SYNOSSO.init:', typeof window.SYNOSSO.init);
    console.log('   SYNOSSO.login:', typeof window.SYNOSSO.login);
    console.log('   SYNOSSO.logout:', typeof window.SYNOSSO.logout);
  } else {
    console.log('   SDK 未加载');
  }
  
  // 6. LocalStorage 检查
  console.log('6. LocalStorage:');
  console.log('   auth_token:', localStorage.getItem('auth_token') ? '✓ 存在' : '✗ 不存在');
  console.log('   auth_user:', localStorage.getItem('auth_user') ? '✓ 存在' : '✗ 不存在');
  
  console.log('\n=== 调试完成 ===');
})();
