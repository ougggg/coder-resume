export interface Skill {
  id: string;
  glyph: string;
  title: string;
  summary: string;
  href: string;
  evidence: string;
  scope: string;
  tags: string[];
}

// Public skill statements are carried over verbatim from the existing page.
// Array order controls both the map and the reading index; no proficiency scores.
export const skills: Skill[] = [
  { id: 'java-core', glyph: '{}', title: 'Java 核心', summary: 'JUC、Stream 与异步任务编排。',
    href: '#cloud-project-title', evidence: '云图库 · 并发采集',
    scope: '扎实的并发与集合基础，熟练 Lambda/Stream 流。遵循阿里开发规范，注重代码优雅性。',
    tags: ['JUC', 'Stream API', '自定义注解'] },
  { id: 'frameworks', glyph: '▱', title: '主流框架', summary: 'Spring Boot、MyBatis-Plus 与权限组件。',
    href: '#decision-concurrency', evidence: '预约服务 · 并发控制',
    scope: '精通 Spring Boot 开发，熟练整合 MyBatis-Plus。熟悉 Spring Security/JWT 认证体系。',
    tags: ['Spring Boot', 'MyBatis-Plus', 'Spring Session'] },
  { id: 'ai-engineering', glyph: '✳', title: 'AI 工程化', summary: 'LangChain4j、RAG 与 Agent 工具链。',
    href: '#flow-question', evidence: '探索知识问答链路',
    scope: '丰富的 LLM 应用落地经验。熟练使用 LangChain4j 构建 RAG 系统，具备 Agent 智能体开发经验。',
    tags: ['LangChain4j', 'RAG', 'Prompt Engineering'] },
  { id: 'infrastructure', glyph: '⌘', title: '中间件与数据库', summary: 'MySQL、Redis 与 WebSocket 实时通信。',
    href: '#decision-cache', evidence: '多级缓存 · 性能优化',
    scope: '熟悉 MySQL 索引优化，Redis + Caffeine 多级缓存体系。掌握 WebSocket 实时通信。',
    tags: ['MySQL', 'Redis', 'WebSocket', 'COS'] },
];
