# Tasks: ガントチャート進捗可視化Webアプリ

**Input**: Design documents from `/specs/001-gantt-chart/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md

**Tests**: Constitution requires TDD approach. Tests are included for each user story.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

Based on plan.md, this is a Next.js App Router project:
- Source: `src/`
- Tests: `tests/`
- Components: `src/components/`
- Stores: `src/stores/`
- Utilities: `src/lib/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize Next.js project with TypeScript, Tailwind CSS, App Router in project root
- [x] T002 Configure TypeScript strict mode in tsconfig.json
- [x] T003 [P] Initialize shadcn/ui and install required components (button, input, dialog, card, form, calendar, slider, select, toast)
- [x] T004 [P] Install dependencies: jotai, date-fns, @dnd-kit/core, uuid in package.json
- [x] T005 [P] Configure Vitest and React Testing Library in vitest.config.ts and tests/setup.ts
- [x] T006 [P] Configure ESLint and Prettier for Japanese locale in .eslintrc.json and .prettierrc
- [x] T007 Create directory structure per plan.md (src/components/, src/stores/, src/hooks/, src/lib/, src/types/, tests/)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Define core types (Project, Task, ValidationResult) in src/types/index.ts
- [x] T009 [P] Implement localStorage wrapper with migration support in src/lib/storage.ts
- [x] T010 [P] Implement date utility functions (formatDate, parseDate, getDaysBetween) in src/lib/dateUtils.ts
- [x] T011 [P] Implement validation functions (validateProjectName, validateTaskDates, validateProgress) in src/lib/validators.ts
- [x] T012 Implement Jotai atoms for projects (projectsAtom, selectedProjectIdAtom) in src/stores/projectAtoms.ts
- [x] T013 Implement Jotai atoms for UI state (timelineUnitAtom, todayAtom) in src/stores/uiAtoms.ts
- [x] T014 [P] Create ConfirmDialog component with Japanese text in src/components/common/ConfirmDialog.tsx
- [x] T015 [P] Create DatePicker component using shadcn calendar in src/components/common/DatePicker.tsx
- [x] T016 Create root layout with Japanese font and Jotai Provider in src/app/layout.tsx
- [x] T017 Configure global styles with Tailwind in src/app/globals.css

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - プロジェクトとタスクの作成 (Priority: P1) 🎯 MVP

**Goal**: ユーザーがプロジェクトを作成し、タスクを追加・編集できる

**Independent Test**: プロジェクトを作成し、複数のタスクを追加。各タスクに日付と進捗率を設定し、ブラウザリロード後もデータが保持されることを確認。

### Tests for User Story 1

- [x] T018 [P] [US1] Unit test for projectAtoms CRUD operations in tests/unit/stores/projectAtoms.test.ts
- [x] T019 [P] [US1] Unit test for validators (project name, task dates, progress) in tests/unit/lib/validators.test.ts
- [x] T020 [P] [US1] Integration test for project creation flow in tests/integration/project-creation.test.tsx

### Implementation for User Story 1

- [x] T021 [P] [US1] Implement useProjects hook (create, update, delete project) in src/hooks/useProjects.ts
- [x] T022 [P] [US1] Implement useTasks hook (add, update, delete task) in src/hooks/useTasks.ts
- [x] T023 [US1] Create ProjectForm component (name input, submit) in src/components/project/ProjectForm.tsx
- [x] T024 [US1] Create ProjectList component (list, select, delete) in src/components/project/ProjectList.tsx
- [x] T025 [US1] Create TaskForm component (name, dates, progress inputs) in src/components/project/TaskForm.tsx
- [x] T026 [US1] Create TaskList component (list tasks with edit/delete) in src/components/project/TaskList.tsx
- [x] T027 [US1] Implement home page with ProjectList and ProjectForm in src/app/page.tsx
- [x] T028 [US1] Add toast notifications for CRUD operations in src/components/project/ProjectList.tsx
- [x] T029 [US1] Implement project deletion with ConfirmDialog in src/components/project/ProjectList.tsx
- [x] T030 [US1] Implement task deletion with ConfirmDialog in src/components/project/TaskList.tsx

**Checkpoint**: User Story 1 complete - プロジェクトとタスクのCRUD操作が可能

---

## Phase 4: User Story 2 - ガントチャート表示 (Priority: P1) 🎯 MVP

**Goal**: タスクをガントチャート形式で視覚的に表示し、進捗状況を色で識別できる

**Independent Test**: タスクを持つプロジェクトを選択し、ガントチャートビューでタスクバーが正しい期間で表示され、進捗率に応じた色分けを確認。

### Tests for User Story 2

- [x] T031 [P] [US2] Unit test for ganttUtils (calculateTaskPosition, calculateTimelineRange) in tests/unit/lib/ganttUtils.test.ts
- [x] T032 [P] [US2] Unit test for TaskBar component rendering in tests/unit/components/TaskBar.test.tsx
- [x] T033 [P] [US2] Integration test for GanttChart display in tests/integration/gantt-display.test.tsx

### Implementation for User Story 2

- [x] T034 [P] [US2] Implement gantt calculation utilities (position, width, timeline range) in src/lib/ganttUtils.ts
- [x] T035 [US2] Create TimelineHeader component (date labels based on unit) in src/components/gantt/TimelineHeader.tsx
- [x] T036 [US2] Create TaskBar component (bar with progress fill, delayed indicator) in src/components/gantt/TaskBar.tsx
- [x] T037 [US2] Create Timeline component (grid background, today line) in src/components/gantt/Timeline.tsx
- [x] T038 [US2] Create GanttChart container component in src/components/gantt/GanttChart.tsx
- [x] T039 [US2] Create timeline unit selector (day/week/month toggle) in src/components/gantt/TimelineUnitSelector.tsx
- [x] T040 [US2] Implement project detail page with GanttChart in src/app/projects/[id]/page.tsx
- [x] T041 [US2] Add horizontal scrolling and task name column to GanttChart in src/components/gantt/GanttChart.tsx
- [x] T042 [US2] Implement delayed task visual indicator (red border/color) in src/components/gantt/TaskBar.tsx

**Checkpoint**: User Story 2 complete - ガントチャートでタスク表示、進捗・遅延を視覚的に識別可能

---

## Phase 5: User Story 3 - タスクのドラッグ操作 (Priority: P2)

**Goal**: ガントチャート上でタスクバーをドラッグして期間を変更できる

**Independent Test**: ガントチャート上でタスクバーをドラッグして移動、端をドラッグしてリサイズ。開始日・終了日が正しく更新されることを確認。

### Tests for User Story 3

- [ ] T043 [P] [US3] Unit test for useDragTask hook in tests/unit/hooks/useDragTask.test.ts
- [ ] T044 [P] [US3] Integration test for drag-to-move task in tests/integration/task-drag.test.tsx

### Implementation for User Story 3

- [ ] T045 [US3] Implement useDragTask hook with @dnd-kit in src/hooks/useDragTask.ts
- [ ] T046 [US3] Add drag-to-move functionality to TaskBar in src/components/gantt/TaskBar.tsx
- [ ] T047 [US3] Add resize handles (left/right edges) to TaskBar in src/components/gantt/TaskBar.tsx
- [ ] T048 [US3] Implement drag-to-resize functionality in src/hooks/useDragTask.ts
- [ ] T049 [US3] Update task dates on drag end in src/components/gantt/GanttChart.tsx
- [ ] T050 [US3] Add visual feedback during drag (opacity, cursor) in src/components/gantt/TaskBar.tsx

**Checkpoint**: User Story 3 complete - ドラッグでタスク期間変更可能

---

## Phase 6: User Story 4 - タスク依存関係の設定 (Priority: P3)

**Goal**: タスク間の依存関係を設定し、矢印で視覚的に表示する

**Independent Test**: 2つのタスク間に依存関係を設定し、ガントチャート上で矢印が正しく描画されることを確認。

### Tests for User Story 4

- [ ] T051 [P] [US4] Unit test for cyclic dependency detection in tests/unit/lib/validators.test.ts
- [ ] T052 [P] [US4] Unit test for DependencyArrow SVG path calculation in tests/unit/components/DependencyArrow.test.tsx
- [ ] T053 [P] [US4] Integration test for dependency creation flow in tests/integration/task-dependency.test.tsx

### Implementation for User Story 4

- [ ] T054 [P] [US4] Implement hasCyclicDependency validation in src/lib/validators.ts
- [ ] T055 [US4] Add dependency field to TaskForm in src/components/project/TaskForm.tsx
- [ ] T056 [US4] Create DependencyArrow component (SVG bezier curve) in src/components/gantt/DependencyArrow.tsx
- [ ] T057 [US4] Implement arrow path calculation (from predecessor end to successor start) in src/lib/ganttUtils.ts
- [ ] T058 [US4] Integrate DependencyArrow rendering into GanttChart in src/components/gantt/GanttChart.tsx
- [ ] T059 [US4] Add dependency deletion functionality in src/components/project/TaskForm.tsx

**Checkpoint**: User Story 4 complete - 依存関係の設定と矢印表示が可能

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T060 [P] Add keyboard navigation (Tab, Arrow keys) to GanttChart in src/components/gantt/GanttChart.tsx
- [ ] T061 [P] Add aria-labels for accessibility to TaskBar and DependencyArrow
- [ ] T062 [P] Implement responsive layout for mobile (320px-768px) in src/components/gantt/GanttChart.tsx
- [ ] T063 [P] E2E test for complete user flow (create project → add tasks → view gantt → drag) in tests/e2e/gantt.spec.ts
- [ ] T064 Performance optimization: memo TaskBar and use virtualization for 100+ tasks in src/components/gantt/TaskBar.tsx
- [ ] T065 Run quickstart.md validation and fix any issues
- [ ] T066 Bundle size check and optimization (target: <250KB gzipped)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - can start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 completion - BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 completion
- **Phase 4 (US2)**: Depends on Phase 2 completion, can start parallel with US1
- **Phase 5 (US3)**: Depends on Phase 4 (US2) - needs GanttChart component
- **Phase 6 (US4)**: Depends on Phase 4 (US2) - needs GanttChart component
- **Phase 7 (Polish)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Foundation only - プロジェクト・タスクCRUD
- **User Story 2 (P1)**: Foundation + US1 integration - ガントチャート表示
- **User Story 3 (P2)**: US2 required - ドラッグ操作はGanttChart上で実行
- **User Story 4 (P3)**: US2 required - 依存矢印はGanttChart上に描画

### Parallel Opportunities

Phase 1 (Setup):
```
T003, T004, T005, T006 can run in parallel
```

Phase 2 (Foundational):
```
T009, T010, T011 can run in parallel
T014, T015 can run in parallel
```

Phase 3 (US1):
```
T018, T019, T020 can run in parallel (tests)
T021, T022 can run in parallel (hooks)
```

Phase 4 (US2):
```
T031, T032, T033 can run in parallel (tests)
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (プロジェクト・タスク作成)
4. Complete Phase 4: User Story 2 (ガントチャート表示)
5. **STOP and VALIDATE**: MVP完成 - プロジェクト作成、タスク追加、ガントチャート表示が動作確認可能
6. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → 基盤完成
2. + User Story 1 → タスク管理機能のみでテスト可能
3. + User Story 2 → **MVP完成！** ガントチャート表示可能
4. + User Story 3 → UX向上（ドラッグ操作）
5. + User Story 4 → 高度な機能（依存関係）
6. + Polish → 本番品質

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Constitution requires TDD: tests written before implementation
- Japanese text for all UI messages and labels
- All tasks include specific file paths for clarity
- Verify tests fail before implementing corresponding functionality
- Commit after each task or logical group
