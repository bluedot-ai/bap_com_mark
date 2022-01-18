/*
 * @Description: 图像标注api
 * @Version: 2.0
 * @Autor: liuhongbin
 * @Date: 2022-01-05 14:12:13
 * @LastEditors: liyumeng
 * @LastEditTime: 2022-01-18 16:45:22
 */
import request from '@/utils/request'
import { version } from './config'

/**
   * 获取任务信息
   * @param {String} spaceId
   * @param {String} annotationId
   */
export function getInfo(spaceId, annotationId) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_task/detail/${annotationId}`,
    method: 'get'
  })
}

/**
   * 获取图片列表
   * @param {String} spaceId
   * @param {String} annotationId
   */
export function getImageList(spaceId, annotationId) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_task/file/${annotationId}`,
    method: 'get'
  })
}

/**
   * get image info
   * @param {String} spaceId
   * @param {String} annotationId
   * @param {String} pictureIndex
   */
export function getImgInfo(spaceId, annotationId) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_task/file/detail/${annotationId}`,
    method: 'get'
  })
}

/**
   * get image task detail
   * @param {String} spaceId
   * @param {String} taskId
   */
export function getTaskDetail(spaceId, taskId) {
  return request({
    url: `${version}/spaces/${spaceId}/enhancement/task/${taskId}`,
    method: 'get'
  })
}

/**
   * 数据标注-获取图片标注详情
   * @param {String} spaceId
   * @param {String} params
   */
export function getPicAnnotation(spaceId, annotationId, pictureId) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags_list/pictsure/${annotationId}/${pictureId}`,
    method: 'get'
  })
}

/**
   * save image Info
   * @param {String} spaceId
   * @param {String} params
   */
export function saveImgInfo(spaceId, data) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_task/file/save`,
    method: 'post',
    data
  })
}

/**
   * 数据标注-添加标签
   * @param {String} spaceId
   * @param {String} annotationId
   */
export function createTag(spaceId, params) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags`,
    method: 'post',
    data: params
  })
}

/**
   * 数据标注-删除标签
   * @param {String} spaceId
   * @param {String} params
   */
export function deleteTag(spaceId, annotationId, params) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags/${annotationId}`,
    method: 'delete',
    data: params
  })
}
