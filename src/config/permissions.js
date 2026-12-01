/**
 * 业务权限码清单
 *
 * 命名规范：域:资源:动作（全小写，冒号分隔）
 *   - 域：page（业务页）、demo（演示）等
 *   - 资源：list / form / detail / editor / upload / message / content / analysis / setting
 *   - 动作：create / edit / remove / export / import / submit / draft / publish / copy / download / retry / pick / setting
 *
 * 使用方式：
 *   1. 模板指令：<el-button v-permission="PERM.LIST_REMOVE">删除</el-button>
 *   2. 逻辑判断：if (hasPerm(PERM.LIST_EXPORT)) { ... }
 *   3. 路由 meta：meta: { permissions: [PERM.LIST_EXPORT] }
 *
 * 后端对接：登录接口返回的 permissions 数组直接填这些字符串；
 * 超管返回 ['*:*:*'] 即全部放行。前端指令只做展示层控制，
 * 真实系统必须在服务端对每个写操作再做一次校验。
 */

export const PERM = {
  /** 员工台账 · 列表页 */
  LIST_CREATE: 'page:list:create',
  LIST_EDIT: 'page:list:edit',
  LIST_REMOVE: 'page:list:remove',
  LIST_EXPORT: 'page:list:export',
  LIST_IMPORT: 'page:list:import',

  /** 入职登记 · 表单页 */
  FORM_SUBMIT: 'page:form:submit',
  FORM_DRAFT: 'page:form:draft',
  FORM_REMOVE: 'page:form:remove',

  /** 员工档案 · 详情页 */
  DETAIL_EDIT: 'page:detail:edit',
  DETAIL_COPY: 'page:detail:copy',
  DETAIL_DOWNLOAD: 'page:detail:download',

  /** 编辑器页 */
  EDITOR_PUBLISH: 'page:editor:publish',
  EDITOR_DRAFT: 'page:editor:draft',

  /** 上传页 */
  UPLOAD_PICK: 'page:upload:pick',
  UPLOAD_RETRY: 'page:upload:retry',
  UPLOAD_REMOVE: 'page:upload:remove',

  /** 消息页 */
  MESSAGE_SETTING: 'page:message:setting',
  MESSAGE_REMOVE: 'page:message:remove',

  /** 内容页 */
  CONTENT_CREATE: 'page:content:create',

  /** 图表页 */
  ANALYSIS_EXPORT: 'page:analysis:export',

  /** 设置页 */
  SETTING_SAVE: 'page:setting:save'
}

/** 全量权限码（供文档、后端对接、权限配置页使用） */
export const PERM_LIST = Object.values(PERM)
