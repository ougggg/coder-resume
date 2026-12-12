import { z } from 'zod';
import type { Project } from './schema';

const text = z.string().trim().min(1);
const identifier = text.regex(/^[a-z][a-z0-9-]*$/);
const nodeSchema = z.object({
  id: identifier,
  label: text,
  detail: text,
  kind: z.enum(['application', 'service', 'database', 'model', 'cache', 'image', 'source']),
}).strict();

export const projectStorySchema = z.object({
  projectId: identifier,
  tone: z.enum(['paper', 'ink']),
  layout: z.enum(['layers', 'streams']),
  thesis: text,
  diagramTitle: text,
  diagramNote: text,
  metricNote: text,
  lanes: z.array(z.object({ id: identifier, label: text, nodes: z.array(nodeSchema).min(1) }).strict()).min(1),
  edges: z.array(z.object({ from: identifier, to: identifier }).strict()),
  threads: z.array(z.object({
    id: identifier, label: text, sourceDetailIndex: z.number().int().nonnegative(), nodeIds: z.array(identifier).min(1),
  }).strict()).min(1),
}).strict().superRefine((story, context) => {
  const nodes = story.lanes.flatMap(lane => lane.nodes.map(node => node.id));
  const unique = new Set(nodes);
  for (const [label, ids] of [
    ['node', nodes], ['lane', story.lanes.map(lane => lane.id)], ['thread', story.threads.map(thread => thread.id)],
  ] as const) {
    if (new Set(ids).size !== ids.length) context.addIssue({ code: 'custom', message: `Duplicate ${label} IDs` });
  }
  if (story.edges.some(edge => !unique.has(edge.from) || !unique.has(edge.to) || edge.from === edge.to)) {
    context.addIssue({ code: 'custom', message: 'Edges must join two existing, distinct nodes' });
  }
  if (story.threads.some(thread => thread.nodeIds.some(node => !unique.has(node)))) {
    context.addIssue({ code: 'custom', message: 'Thread references a missing node' });
  }
});

export type ProjectStory = z.infer<typeof projectStorySchema>;

// This is editorial presentation data. Source details remain in projects.json;
// the graphs describe implementation relationships, never a production topology.
export const projectStories: ProjectStory[] = z.array(projectStorySchema).parse([
  {
    projectId: 'service-project-title', tone: 'paper', layout: 'layers',
    thesis: '把服务连接起来，\n也把边界设计清楚。',
    diagramTitle: '从业务场景，到实现边界',
    diagramNote: '基于项目记录的实现关系示意，非部署拓扑或产品截图。连线表达技术关联。',
    metricNote: '24h 为项目咨询服务描述，不作为系统可用性 SLA。',
    lanes: [
      { id: 'scenarios', label: '业务场景', nodes: [
        { id: 'government', label: '政务办理', detail: '服务模块', kind: 'application' },
        { id: 'appointment', label: '医疗预约', detail: '挂号与名额', kind: 'application' },
        { id: 'assistant', label: 'AI 智能助手', detail: '知识咨询', kind: 'application' },
      ] },
      { id: 'application', label: '服务与边界', nodes: [
        { id: 'spring', label: 'Spring Boot 3', detail: '业务实现', kind: 'service' },
        { id: 'permissions', label: 'AOP + 自定义注解', detail: '轻量权限校验', kind: 'service' },
        { id: 'langchain', label: 'LangChain4j', detail: '问答链路', kind: 'model' },
      ] },
      { id: 'foundation', label: '关键技术', nodes: [
        { id: 'mysql', label: 'MySQL · CAS', detail: '预约并发控制', kind: 'database' },
        { id: 'redis-search', label: 'RedisSearch', detail: '知识库向量', kind: 'database' },
        { id: 'qwen', label: '通义千问', detail: '模型生成', kind: 'model' },
      ] },
    ],
    edges: [
      { from: 'government', to: 'spring' }, { from: 'appointment', to: 'spring' },
      { from: 'spring', to: 'permissions' }, { from: 'spring', to: 'mysql' },
      { from: 'assistant', to: 'langchain' }, { from: 'langchain', to: 'redis-search' },
      { from: 'langchain', to: 'qwen' },
    ],
    threads: [
      { id: 'knowledge', label: '知识问答', sourceDetailIndex: 0, nodeIds: ['assistant', 'langchain', 'redis-search', 'qwen'] },
      { id: 'concurrency', label: '预约并发', sourceDetailIndex: 1, nodeIds: ['appointment', 'spring', 'mysql'] },
      { id: 'permission', label: '权限边界', sourceDetailIndex: 2, nodeIds: ['government', 'spring', 'permissions'] },
    ],
  },
  {
    projectId: 'cloud-project-title', tone: 'ink', layout: 'streams',
    thesis: '一张图片背后，\n是三条工程链路。',
    diagramTitle: '读取、创造与采集',
    diagramNote: '工程能力示意，非产品界面。三条链路分别表达已有实现，不表示实测调用时序。',
    metricNote: '400% 来自原项目记录；当前未附公开的基准、负载和测量条件。',
    lanes: [
      { id: 'cache', label: '高速读取', nodes: [
        { id: 'request', label: '图片访问', detail: '高频数据', kind: 'image' },
        { id: 'caffeine', label: 'Caffeine', detail: '本地缓存', kind: 'cache' },
        { id: 'redis', label: 'Redis', detail: '二级缓存', kind: 'database' },
      ] },
      { id: 'creation', label: 'AI 图像能力', nodes: [
        { id: 'creative-input', label: '创作需求', detail: '文本或图片', kind: 'source' },
        { id: 'image-model', label: '阿里云千问', detail: '大模型集成', kind: 'model' },
        { id: 'image-output', label: '图像生成与编辑', detail: '文生图 · 扩图 · 重绘', kind: 'image' },
      ] },
      { id: 'ingestion', label: '并行采集', nodes: [
        { id: 'web-source', label: '网页内容', detail: '采集输入', kind: 'source' },
        { id: 'jsoup', label: 'Jsoup', detail: '页面解析', kind: 'service' },
        { id: 'future', label: 'CompletableFuture', detail: '并发任务', kind: 'service' },
      ] },
    ],
    edges: [
      { from: 'request', to: 'caffeine' }, { from: 'caffeine', to: 'redis' },
      { from: 'creative-input', to: 'image-model' }, { from: 'image-model', to: 'image-output' },
      { from: 'web-source', to: 'jsoup' }, { from: 'jsoup', to: 'future' },
    ],
    threads: [
      { id: 'read', label: '缓存读取', sourceDetailIndex: 0, nodeIds: ['request', 'caffeine', 'redis'] },
      { id: 'create', label: 'AI 图像', sourceDetailIndex: 1, nodeIds: ['creative-input', 'image-model', 'image-output'] },
      { id: 'collect', label: '并发采集', sourceDetailIndex: 2, nodeIds: ['web-source', 'jsoup', 'future'] },
      { id: 'invalidate', label: '一致性', sourceDetailIndex: 3, nodeIds: ['caffeine', 'redis'] },
    ],
  },
]);

export function getProjectStory(projectId: string): ProjectStory | undefined {
  return projectStories.find(story => story.projectId === projectId);
}

export function orderProjectStories(projects: Project[]): Project[] {
  const rank = new Map(projectStories.map((story, index) => [story.projectId, index]));
  return [...projects].sort((left, right) => (rank.get(left.id) ?? Infinity) - (rank.get(right.id) ?? Infinity));
}

export function assertStoryMatchesProject(story: ProjectStory, project: Project): void {
  if (story.projectId !== project.id || story.threads.some(thread => !project.details[thread.sourceDetailIndex])) {
    throw new Error(`Story sources do not match project ${project.id}`);
  }
}
