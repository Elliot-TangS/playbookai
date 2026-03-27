# PlaybookAI 系统性重构架构

## 一、当前问题分析

### 问题 1：不够游戏化
- 虽有 mission / checkpoint / boss 术语，但缺少真正的游戏循环
- 无 XP / level / streak 的持续反馈
- 节点视觉区分弱，看不出主线 / 修复 / Boss
- 完成/失败反馈不够强烈
- AI Coach 存在感弱

### 问题 2：Onboarding 未接入 AI
- 用户选择的目标、水平、动机、兴趣只存 localStorage
- 编译 API 不接收 learner_profile
- AI 生成内容无法根据用户画像个性化

---

## 二、新产品结构与用户主流程

```
Onboarding → Generate Profile → AI Compile Path → World Map → Mission → Result → Repair/Boss/Reward → Next Mission
```

### 页面层级

| 页面 | 路由 | 职责 |
|------|------|------|
| **Mission Hub** | `/dashboard` | 首页：当前世界、推荐路径、今日任务、主 CTA |
| **World Map** | `/world/[id]` | 战役地图：节点层级、推荐路径、AI Coach |
| **Lesson / Mission** | `/world/[id]/mission/[id]` | 任务简报 → 学习 → 测验 → 结果 |
| **Repair Lab** | `/mistakes` | 错题修复：根因聚类、修复路径、重试 |
| **Boss Battle** | 同 Mission 路由，节点 kind=boss | 综合挑战、高价值知识点、解锁新世界 |
| **Reward / Progress** | `/progress` | 进度、掌握度、streak、下一解锁 |
| **AI Coach** | 各页面内嵌 | 轻量在场：为什么先学、上次错在哪、今日建议 |
| **Onboarding** | `/onboarding` | 采集 → 生成 profile → 进入上传 |

---

## 三、Onboarding → Learner Profile → AI API 数据流

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐     ┌──────────────┐
│ Onboarding  │ ──► │ LearnerProfile   │ ──► │ POST /api/compile│ ──► │ World JSON   │
│ 5 questions │     │ (store + payload) │     │ + profile 入参   │     │ 个性化内容    │
└─────────────┘     └──────────────────┘     └─────────────────┘     └──────────────┘
```

### Step 1: 用户完成 Onboarding
采集：`learningGoal`, `currentLevel`, `motivationType`, `interestTags`, `timePreference`

### Step 2: 生成 LearnerProfile（含 AI 生成参数）
```typescript
interface LearnerProfileForAI {
  learningGoal: LearningGoal;
  level: CurrentLevel;
  motivationType: MotivationType;
  interestTags: InterestTag[];
  timePreference: TimePreference;
  recommendedMode: LearningModeId;
  explanationStyle: "concise" | "detailed" | "example_heavy" | "theory_first";
  challengePreference: "gentle" | "moderate" | "intense";
  coachTone: "encouraging" | "direct" | "analytical" | "playful";
}
```

### Step 3: 将 profile 传给 AI API
- 所有生成请求（path、mission、question、explanation、repair、boss）都带上 profile
- 作为 prompt context 的一部分

### Step 4: AI 返回 → UI 渲染

---

## 四、AI API Payload 与 Prompt 结构

### 请求 Payload
```typescript
interface CompileRequestPayload {
  file: File;
  title: string;
  description?: string;
  zoneCount: number;
  difficulty: string;
  learnerProfile: LearnerProfileForAI;  // 新增
}
```

### Prompt Context 应包含
- learner profile（目标、水平、动机、兴趣、时间）
- recommended mode
- explanation style
- challenge intensity
- interest-based example preference
- coach tone

### 返回 Schema
保持现有 `World` 类型，但内容由 AI 根据 profile 个性化生成。

---

## 五、必须重构的 5 个核心组件

1. **LearnerProfileStore** — 存储 + 导出 profile 供 API 使用
2. **Compile API** — 接收 `learnerProfile`，写入 prompt
3. **StatusBar** — 顶层：Level / XP / Streak / World / Quest / Mastery
4. **FrameworkGraph** — 节点类型视觉强化（Mission / Checkpoint / Repair / Boss / Locked）
5. **MissionResultPanel** — 完成反馈（XP、解锁、mastery、streak、下一步）

---

## 六、Implementation Plan

### Phase 1: 数据流（优先）✅
- [x] 定义 `LearnerProfileForAI` 类型
- [x] 创建 `profile-store.ts`，与 onboarding 联动
- [x] 修改 `POST /api/compile` 接收 profile
- [x] 修改 compile prompt 注入 profile context

### Phase 2: 游戏化增强 ✅（部分）
- [x] 新增 `GameStatusBar` 组件（Level / XP / Streak / World / Quests / Mastery）
- [x] 强化 `FrameworkGraph` 节点视觉区分（Mission / Checkpoint / Boss / Repair 不同边框与背景）
- [ ] Mission 完成页：XP 增长、解锁提示、下一步推荐
- [ ] 失败页：why wrong、repair path、retry

### Phase 3: Boss 与 Repair
- [ ] Boss 节点专属 UI（压迫感、综合题）
- [ ] Repair Lab 聚焦单 cluster

### Phase 4: AI Coach 在场感
- [ ] Map / Lesson / Result 页轻量 Coach 区块
