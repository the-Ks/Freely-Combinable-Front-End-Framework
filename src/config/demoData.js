/**
 * 演示数据字典 —— 以「K科技 · 企业内部信息管理平台」为统一场景。
 * 各页面从这里取人名/部门/岗位，保证跨页数据一致；接入真实后端后本文件可整份删除。
 */

export const COMPANY = {
  name: 'K科技',
  platform: '企业内部信息管理平台',
  short: '企业信息平台',
  domain: 'huachen-tech.com'
}

export const DEPARTMENTS = ['技术部', '人力资源部', '财务部', '市场部', '行政部', '运营部']

export const POSITIONS = [
  '前端工程师', '后端工程师', '产品经理', '测试工程师', '人事专员',
  '财务主管', '市场专员', '行政助理', '运营经理', '数据分析师'
]

/** 员工台账：工号 / 姓名 / 部门 / 岗位 / 状态 / 入职日期 / 手机号 */
export const STAFF = [
  { no: 'HC-1024', name: '张明远', dept: '技术部', position: '前端工程师', status: '在职', hired: '2023-04-12', phone: '138 0012 1024' },
  { no: 'HC-1031', name: '李思雨', dept: '人力资源部', position: '人事专员', status: '在职', hired: '2023-07-03', phone: '138 0012 1031' },
  { no: 'HC-1042', name: '王建国', dept: '财务部', position: '财务主管', status: '在职', hired: '2022-11-18', phone: '138 0012 1042' },
  { no: 'HC-1055', name: '陈静', dept: '市场部', position: '市场专员', status: '在职', hired: '2024-02-26', phone: '138 0012 1055' },
  { no: 'HC-1063', name: '赵磊', dept: '技术部', position: '后端工程师', status: '休假', hired: '2023-09-08', phone: '138 0012 1063' },
  { no: 'HC-1078', name: '刘晓芸', dept: '运营部', position: '运营经理', status: '在职', hired: '2022-06-15', phone: '138 0012 1078' },
  { no: 'HC-1091', name: '孙浩然', dept: '技术部', position: '产品经理', status: '在职', hired: '2024-05-06', phone: '138 0012 1091' },
  { no: 'HC-1105', name: '周敏', dept: '行政部', position: '行政助理', status: '在职', hired: '2023-12-01', phone: '138 0012 1105' },
  { no: 'HC-1120', name: '吴文博', dept: '技术部', position: '测试工程师', status: '离职', hired: '2022-03-21', phone: '138 0012 1120' },
  { no: 'HC-1136', name: '郑雅琴', dept: '财务部', position: '数据分析师', status: '在职', hired: '2024-08-13', phone: '138 0012 1136' },
  { no: 'HC-1148', name: '黄志强', dept: '市场部', position: '市场专员', status: '在职', hired: '2023-10-09', phone: '138 0012 1148' },
  { no: 'HC-1162', name: '林悦', dept: '人力资源部', position: '人事专员', status: '在职', hired: '2024-01-17', phone: '138 0012 1162' }
]

/** 部门人力分布（用于数据分析页） */
export const DEPT_STATS = [
  { name: '技术部', people: 86, percent: 34, trend: 6.2 },
  { name: '市场部', people: 58, percent: 23, trend: 3.1 },
  { name: '运营部', people: 44, percent: 17, trend: -1.4 },
  { name: '财务部', people: 32, percent: 13, trend: 1.8 },
  { name: '人力资源部', people: 21, percent: 8, trend: 0.6 },
  { name: '行政部', people: 13, percent: 5, trend: -0.8 }
]

/** 常用审批人 / 数据负责人（表单页 owner 下拉、设置页责任人） */
export const OWNERS = ['张明远', '李思雨', '王建国', '陈静', '赵磊', '刘晓芸']

/** 通知公告分类标签 */
export const NOTICE_TAGS = ['公司公告', '制度更新', '人事通知', '行政事务']
