import request from '@/utils/request'

/** 上传图片（MinIO），返回 { url, objectName, fileName, originalName, size, storage } */
export function uploadImage(file) {
  const data = new FormData()
  data.append('file', file)
  return request({ url: '/common/upload', method: 'post', data })
}

/** 上传文件（MinIO），dir 用于自定义存储目录，如 notice/attachment */
export function uploadFile(file, dir) {
  const data = new FormData()
  data.append('file', file)
  if (dir) data.append('dir', dir)
  return request({ url: '/common/uploadFile', method: 'post', data })
}

/** 删除 MinIO 对象（objectName 为上传接口返回值） */
export function deleteFile(objectName) {
  return request({ url: '/common/upload', method: 'delete', params: { objectName } })
}

/** 获取临时访问链接（存储桶非公开读时使用） */
export function getFileUrl(objectName) {
  return request({ url: '/common/presigned', method: 'get', params: { objectName } })
}
