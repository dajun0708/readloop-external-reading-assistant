export interface LexiconEntry {
  term: string;
  phonetic: string;
  meanings: string[];
}

export const demoLexicon: Record<string, LexiconEntry> = {
  ability: {
    term: "ability",
    phonetic: "/əˈbɪləti/",
    meanings: ["能力", "能够完成某事的本领"],
  },
  attention: {
    term: "attention",
    phonetic: "/əˈtenʃn/",
    meanings: ["注意力", "专注"],
  },
  clear: {
    term: "clear",
    phonetic: "/klɪr/",
    meanings: ["清楚的", "明确的"],
  },
  conclusion: {
    term: "conclusion",
    phonetic: "/kənˈkluːʒn/",
    meanings: ["结论", "结尾"],
  },
  confuse: {
    term: "confuse",
    phonetic: "/kənˈfjuːz/",
    meanings: ["使困惑", "混淆"],
  },
  context: {
    term: "context",
    phonetic: "/ˈkɑːntekst/",
    meanings: ["语境", "上下文"],
  },
  deliberate: {
    term: "deliberate",
    phonetic: "/dɪˈlɪbərət/",
    meanings: ["深思熟虑的", "有意的"],
  },
  effort: {
    term: "effort",
    phonetic: "/ˈefərt/",
    meanings: ["努力", "付出的精力"],
  },
  feedback: {
    term: "feedback",
    phonetic: "/ˈfiːdbæk/",
    meanings: ["反馈", "对表现作出的回应"],
  },
  focused: {
    term: "focused",
    phonetic: "/ˈfoʊkəst/",
    meanings: ["专注的", "目标明确的"],
  },
  improve: {
    term: "improve",
    phonetic: "/ɪmˈpruːv/",
    meanings: ["改善", "提高"],
  },
  information: {
    term: "information",
    phonetic: "/ˌɪnfərˈmeɪʃn/",
    meanings: ["信息", "资料"],
  },
  meaningful: {
    term: "meaningful",
    phonetic: "/ˈmiːnɪŋfl/",
    meanings: ["有意义的", "含义重要的"],
  },
  memory: {
    term: "memory",
    phonetic: "/ˈmeməri/",
    meanings: ["记忆", "记忆力"],
  },
  observe: {
    term: "observe",
    phonetic: "/əbˈzɜːrv/",
    meanings: ["观察", "注意到"],
  },
  practice: {
    term: "practice",
    phonetic: "/ˈpræktɪs/",
    meanings: ["练习", "反复实践"],
  },
  progress: {
    term: "progress",
    phonetic: "/ˈprɑːɡres/",
    meanings: ["进步", "进展"],
  },
  repetition: {
    term: "repetition",
    phonetic: "/ˌrepəˈtɪʃn/",
    meanings: ["重复", "反复发生"],
  },
  retrieve: {
    term: "retrieve",
    phonetic: "/rɪˈtriːv/",
    meanings: ["取回", "回忆起"],
  },
  sentence: {
    term: "sentence",
    phonetic: "/ˈsentəns/",
    meanings: ["句子", "判决"],
  },
  specific: {
    term: "specific",
    phonetic: "/spəˈsɪfɪk/",
    meanings: ["具体的", "特定的"],
  },
  structure: {
    term: "structure",
    phonetic: "/ˈstrʌktʃər/",
    meanings: ["结构", "组织方式"],
  },
  summary: {
    term: "summary",
    phonetic: "/ˈsʌməri/",
    meanings: ["总结", "摘要"],
  },
  sustain: {
    term: "sustain",
    phonetic: "/səˈsteɪn/",
    meanings: ["维持", "使持续"],
  },
  target: {
    term: "target",
    phonetic: "/ˈtɑːrɡɪt/",
    meanings: ["目标", "对象"],
  },
  understanding: {
    term: "understanding",
    phonetic: "/ˌʌndərˈstændɪŋ/",
    meanings: ["理解", "认识"],
  },
  vocabulary: {
    term: "vocabulary",
    phonetic: "/vəˈkæbjəleri/",
    meanings: ["词汇", "词汇量"],
  },
};
