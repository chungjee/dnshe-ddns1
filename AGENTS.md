# AGENTS.md - His2026 Development Guide

## Project Overview

His2026 is a university housing management information system built with:
- **Backend**: NestJS 10 + TypeORM + MySQL + Redis
- **Frontend**: React 18 + TypeScript + Ant Design + Vite
- **DXF Service**: Python Flask + ezdxf

## Project Structure

```
His2026/
├── apps/
│   ├── api/          # NestJS backend (port 30000)
│   └── web/          # React frontend (port 1159)
├── services/
│   └── dxf-parser/   # Python Flask DXF service (port 5000)
├── docker/           # Docker Compose configs
└── uploads/          # File uploads
```

## Build, Lint, and Test Commands

### Root Commands (from project root: /Users/zhanglj/opencode/workspace/His2026)
```bash
pnpm install                 # Install dependencies
pnpm build                   # Build all apps (or build:api, build:web)
pnpm dev                     # Start API (port 30000) and web (port 1159)
pnpm dev:api                 # Start NestJS API with hot reload
pnpm dev:web                 # Start Vite dev server
pnpm docker:up               # Start all services with Docker Compose
pnpm docker:down             # Stop all services
pnpm test                    # Run all tests (unit + integration + e2e)
pnpm test:unit               # Run unit tests for both apps
pnpm test:e2e                # Run e2e tests with Playwright
```

### API Commands (from apps/api)
```bash
cd apps/api

# Linting
pnpm lint          # Run ESLint with auto-fix

# Testing
pnpm test                      # Run all tests
pnpm test:watch               # Run tests in watch mode
pnpm test:cov                 # Run tests with coverage
pnpm test:debug               # Debug tests with Node inspector
pnpm test:e2e                 # Run e2e tests

# Run a single test file (3 ways)
pnpm test -- user.service.spec.ts
pnpm test -- src/modules/user/user.service.spec.ts
pnpm test -- --testPathPattern=user.service.spec

# Run tests by pattern
pnpm test -- --testNamePattern="should create"

# Start
pnpm start        # Start production build
pnpm start:dev    # Start with hot reload
pnpm start:debug  # Start with debug mode
pnpm start:prod   # Run compiled JS
```

### Web Commands (from apps/web)
```bash
cd apps/web

pnpm lint         # Run ESLint (no auto-fix, strict mode)
pnpm dev          # Start Vite dev server (port 1159)
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm test:unit          # Run unit tests
pnpm test:integration   # Run integration tests
pnpm test:e2e           # Run e2e browser tests
```

### DXF Service Commands (from services/dxf-parser)
```bash
cd services/dxf-parser
pip install -r requirements.txt    # Install Python dependencies
python app.py                      # Start Flask server (port 5000)
```

## Code Style Guidelines

### TypeScript Configuration
- **Target**: ES2021 (API), ES2020 (Web)
- **Module**: CommonJS (API), ESNext (Web)
- **Path Aliases**: API: `@modules/*`, `@common/*`, `@config/*`; Web: `@/*`, `@components/*`, `@pages/*`, `@services/*`, `@store/*`, `@utils/*`
- **Strict Mode**: Enabled (strictNullChecks: true, noImplicitAny: false for API)
- **Decorators**: Enabled for TypeORM and NestJS (API only)

### Naming Conventions
- **Files**: `*.entity.ts`, `*.service.ts`, `*.controller.ts`, `*.module.ts`, `*.dto.ts`, `*.spec.ts`
- **Test directory**: `__tests__/`
- **Classes**: PascalCase (e.g., `UserService`)
- **Variables/Methods**: camelCase (e.g., `findOne`, `userRepository`)
- **Constants**: UPPER_SNAKE_CASE
- **Entity Columns**: snake_case in DB, camelCase in code

### Import Organization

Order imports strictly:
1. External NestJS/TypeORM packages
2. External third-party packages  
3. Internal path aliases (`@modules/*`, `@common/*`, `@config/*`)
4. Relative imports (local files)

### Entity Design
- Use `@Entity('table_name')` with explicit table names
- Use `@Column({ name: 'column_name' })` for snake_case DB columns
- Use `@PrimaryGeneratedColumn()` for auto-increment IDs
- Use `@CreateDateColumn()` and `@UpdateDateColumn()` for timestamps

### Service Patterns
- Use repository pattern with `@InjectRepository()`
- Use query builder for complex queries with pagination
- Always handle NotFound cases with `NotFoundException`
- Use async/await consistently, avoid .then() chains

### Controller Patterns
- Use Swagger decorators: `@ApiTags()`, `@ApiOperation()`, `@ApiBearerAuth()`
- Use `@UseGuards(JwtAuthGuard)` for protected routes
- Use DTOs for request validation with class-validator
- Return paginated results for list endpoints

### Error Handling
- Use NestJS built-in exceptions (`NotFoundException`, `BadRequestException`, etc.)
- Throw with Chinese error messages for user-facing errors
- Log internal errors with details, rethrow with generic messages
- Never expose stack traces to clients

### Testing Patterns
- Use Jest for testing
- Mock repositories with `getRepositoryToken()` 
- Use `jest.fn()` for method mocks
- Test both success and error cases
- Use `describe` blocks to group related tests

### General Guidelines
1. **No comments** unless explaining complex business logic
2. Always **type** function parameters and return values
3. Use **DTOs** for input validation with class-validator
4. Use **Swagger** for API documentation
5. Use **query builder** for complex database queries
6. Use **pagination** for list endpoints (page/limit)
7. Use **soft deletes** where appropriate with TypeORM
8. Use **transactions** for multi-table operations
9. Follow existing code patterns and conventions
10. Run tests before committing changes