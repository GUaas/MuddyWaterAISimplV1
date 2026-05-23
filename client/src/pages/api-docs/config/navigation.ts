export interface NavItem {
  id: string;
  label: string;
  icon?: string;
  children?: NavItem[];
}

export const navigationConfig: NavItem[] = [
  { id: "introduction", label: "关于简言" },
  { id: "technical", label: "技术实现" },
  { id: "about-us", label: "了解我们" },
  { id: "support", label: "遇到问题" },
];

export const introductionItems: NavItem[] = [
  { id: "introduction", label: "简介" },
  { id: "authentication", label: "认证" },
  { id: "endpoints", label: "端点" },
  { id: "models", label: "模型" },
  { id: "code-example", label: "代码示例" },
  { id: "errors", label: "错误处理" },
];

export const technicalItems: NavItem[] = [
  { id: "architecture", label: "系统架构" },
  { id: "transformer", label: "Transformer" },
  { id: "pretraining", label: "预训练" },
  { id: "finetuning", label: "微调" },
  { id: "inference", label: "推理优化" },
  { id: "performance", label: "性能优化" },
  { id: "security", label: "安全机制" },
];

export const aboutUsItems: NavItem[] = [
  { id: "team", label: "团队介绍" },
  { id: "mission", label: "我们的使命" },
  { id: "careers", label: "加入我们" },
];

export const supportItems: NavItem[] = [
  { id: "faq", label: "常见问题" },
  { id: "contact", label: "联系我们" },
  { id: "feedback", label: "反馈建议" },
];
