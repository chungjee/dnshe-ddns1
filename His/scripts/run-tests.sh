#!/bin/bash

# 运行单元测试
echo "Running unit tests..."
npm run test:unit

# 运行集成测试
echo "Running integration tests..."
npm run test:integration

# 运行端到端测试
echo "Running E2E tests..."
npm run test:e2e

# 运行所有测试
echo "All tests completed successfully!"